-- Moderators can correct another organizer's public events (ADR-0009). They can't
-- move an event to another organizer, unpublish it without a trace, or delete it.

create or replace function public.guard_event_moderation()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.hidden_at is not null then
      raise exception 'use hide_event()' using errcode = '42501';
    end if;
    return new;
  end if;
  if (new.hidden_at, new.hidden_reason) is distinct from (old.hidden_at, old.hidden_reason) then
    raise exception 'use hide_event() or restore_event()' using errcode = '42501';
  end if;
  if not is_org_member(old.org_id)
    and (new.org_id, new.status) is distinct from (old.org_id, old.status) then
    raise exception 'moderators cannot change the organizer or status' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop policy event_update on events;
create policy event_update on events for update
  using (
    is_org_member(org_id)
    or (is_moderator() and (status = 'published' or hidden_at is not null))
  )
  with check (
    is_org_member(org_id)
    or (is_moderator() and (status = 'published' or hidden_at is not null))
  );

-- The subquery runs under the events policy, so moderators only reach public events.
drop policy i18n_write on event_i18n;
create policy i18n_write on event_i18n for all
  using (exists (
    select 1 from events e where e.id = event_id and (is_org_member(e.org_id) or is_moderator())
  ))
  with check (exists (
    select 1 from events e where e.id = event_id and (is_org_member(e.org_id) or is_moderator())
  ));

drop policy override_write on occurrence_overrides;
create policy override_write on occurrence_overrides for all
  using (exists (
    select 1 from events e where e.id = event_id and (is_org_member(e.org_id) or is_moderator())
  ))
  with check (exists (
    select 1 from events e where e.id = event_id and (is_org_member(e.org_id) or is_moderator())
  ));

-- Correcting an address adds a venue. Existing venues stay out of reach because other
-- events may use them.
drop policy venue_insert on venues;
create policy venue_insert on venues for insert
  with check (is_org_member(org_id) or is_moderator());

-- save_event() takes an optional note that moderators leave for the organizer. It can
-- also remove the photo, so that change and the note land in the same history entry.
drop function public.save_event(uuid, jsonb, jsonb);
create function public.save_event(
  p_id uuid,
  p_event jsonb,
  p_translations jsonb,
  p_note text default null
)
returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  saved_id uuid;
begin
  -- Read by record_event_change() when this transaction commits.
  perform set_config('app.moderation_note', coalesce(left(trim(p_note), 500), ''), true);

  if p_id is null then
    insert into events (
      org_id, venue_id, categories, tags, status, rrule, dtstart_local, timezone,
      duration_minutes, price_kind, price_amount, source_lang
    )
    values (
      (p_event ->> 'org_id')::uuid,
      (p_event ->> 'venue_id')::uuid,
      array(select jsonb_array_elements_text(p_event -> 'categories')),
      array(select jsonb_array_elements_text(p_event -> 'tags')),
      p_event ->> 'status',
      p_event ->> 'rrule',
      (p_event ->> 'dtstart_local')::timestamp,
      coalesce(p_event ->> 'timezone', 'Europe/Berlin'),
      (p_event ->> 'duration_minutes')::int,
      p_event ->> 'price_kind',
      (p_event ->> 'price_amount')::numeric,
      p_event ->> 'source_lang'
    )
    returning id into saved_id;
  else
    update events set
      org_id = (p_event ->> 'org_id')::uuid,
      venue_id = (p_event ->> 'venue_id')::uuid,
      categories = array(select jsonb_array_elements_text(p_event -> 'categories')),
      tags = array(select jsonb_array_elements_text(p_event -> 'tags')),
      status = p_event ->> 'status',
      rrule = p_event ->> 'rrule',
      dtstart_local = (p_event ->> 'dtstart_local')::timestamp,
      timezone = coalesce(p_event ->> 'timezone', 'Europe/Berlin'),
      duration_minutes = (p_event ->> 'duration_minutes')::int,
      price_kind = p_event ->> 'price_kind',
      price_amount = (p_event ->> 'price_amount')::numeric,
      source_lang = p_event ->> 'source_lang',
      hero_photo = case when (p_event ->> 'remove_photo')::boolean then null else hero_photo end
    where id = p_id
    returning id into saved_id;

    -- RLS hides other orgs' rows, so "not found" also covers "not yours".
    if saved_id is null then
      raise exception 'event not found' using errcode = 'P0002';
    end if;
  end if;

  delete from event_i18n where event_id = saved_id;
  insert into event_i18n (event_id, locale, title, description, note, is_human_edited)
  select
    saved_id,
    translation ->> 'locale',
    translation ->> 'title',
    coalesce(translation ->> 'description', ''),
    coalesce(translation ->> 'note', ''),
    coalesce((translation ->> 'is_human_edited')::boolean, true)
  from jsonb_array_elements(p_translations) as translation;

  return saved_id;
end;
$$;

revoke execute on function public.save_event(uuid, jsonb, jsonb, text) from public, anon;
grant execute on function public.save_event(uuid, jsonb, jsonb, text) to authenticated;

create or replace function public.record_event_change()
returns trigger
language plpgsql security definer set search_path = public as $$
declare
  changed_id uuid := case when tg_table_name = 'events'
    then coalesce(to_jsonb(new), to_jsonb(old)) ->> 'id'
    else coalesce(to_jsonb(new), to_jsonb(old)) ->> 'event_id' end;
  previous event_history;
  current_state jsonb := event_snapshot(changed_id);
  change text;
  owner_id uuid;
  acting_role text;
begin
  select * into previous from event_history
  where event_id = changed_id order by id desc limit 1;

  if previous.id is null then
    if current_state is null then return null; end if;
    change := 'created';
  elsif previous.snapshot is not distinct from current_state then
    -- A save touches several rows; the first trigger already recorded all of it.
    return null;
  elsif current_state is null then
    change := 'deleted';
  elsif previous.snapshot ->> 'hidden_at' is null and current_state ->> 'hidden_at' is not null then
    change := 'hidden';
  elsif previous.snapshot ->> 'hidden_at' is not null and current_state ->> 'hidden_at' is null then
    change := 'restored';
  else
    change := 'updated';
  end if;

  owner_id := coalesce((current_state ->> 'org_id')::uuid, previous.org_id);

  acting_role := case
    when auth.uid() is null then 'system'
    when change in ('hidden', 'restored') then 'moderator'
    when is_moderator() and not is_org_member(owner_id) then 'moderator'
    else 'organizer'
  end;

  insert into event_history (event_id, org_id, action, actor_id, actor_role, note, snapshot)
  values (
    changed_id,
    owner_id,
    change,
    auth.uid(),
    acting_role,
    case
      when change = 'hidden' then current_state ->> 'hidden_reason'
      when acting_role = 'moderator' then nullif(current_setting('app.moderation_note', true), '')
    end,
    current_state
  );
  return null;
end;
$$;

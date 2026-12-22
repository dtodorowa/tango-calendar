-- Moderators can hide published events of any organizer, and every event change is
-- recorded. See ADR-0009.

-- ---------------------------------------------------------------------------
-- Who moderates. Rows are added by the super-admin in SQL (supabase/README.md);
-- there is deliberately no insert policy.
-- ---------------------------------------------------------------------------

create table moderators (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table moderators enable row level security;
revoke all on moderators from anon, authenticated;

create function public.is_moderator()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from moderators where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Hiding is separate from draft/published, so an organizer can't undo it by
-- publishing again.
-- ---------------------------------------------------------------------------

alter table events
  add column hidden_at timestamptz,
  add column hidden_reason text check (length(hidden_reason) between 1 and 500),
  add constraint events_hidden_has_reason check ((hidden_at is null) = (hidden_reason is null));

-- Inside the security definer functions below current_user is their owner, so this
-- only stops direct writes through the API.
create function public.guard_event_moderation()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.hidden_at is not null then
      raise exception 'use hide_event()' using errcode = '42501';
    end if;
  elsif (new.hidden_at, new.hidden_reason) is distinct from (old.hidden_at, old.hidden_reason) then
    raise exception 'use hide_event() or restore_event()' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger events_guard_moderation
  before insert or update on events
  for each row execute function public.guard_event_moderation();

drop policy event_select on events;
create policy event_select on events for select using (
  (status = 'published' and hidden_at is null)
  or is_org_member(org_id)
  or (is_moderator() and (status = 'published' or hidden_at is not null))
);

-- The subquery runs under the events policy, so these follow it automatically.
drop policy i18n_select on event_i18n;
create policy i18n_select on event_i18n for select using (
  exists (select 1 from events e where e.id = event_id)
);
drop policy override_select on occurrence_overrides;
create policy override_select on occurrence_overrides for select using (
  exists (select 1 from events e where e.id = event_id)
);

create function public.hide_event(p_event_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_moderator() then
    raise exception 'moderators only' using errcode = '42501';
  end if;
  update events set hidden_at = now(), hidden_reason = trim(p_reason)
  where id = p_event_id and status = 'published' and hidden_at is null;
  if not found then
    raise exception 'no visible event' using errcode = 'P0002';
  end if;
end;
$$;

create function public.restore_event(p_event_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_moderator() then
    raise exception 'moderators only' using errcode = '42501';
  end if;
  update events set hidden_at = null, hidden_reason = null
  where id = p_event_id and hidden_at is not null;
  if not found then
    raise exception 'no hidden event' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.hide_event(uuid, text) from public, anon;
revoke execute on function public.restore_event(uuid) from public, anon;
grant execute on function public.hide_event(uuid, text) to authenticated;
grant execute on function public.restore_event(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- History: one full snapshot per change. event_id and org_id carry no foreign key,
-- so entries outlive a deleted event or organizer.
-- ---------------------------------------------------------------------------

create table event_history (
  id         bigint generated always as identity primary key,
  event_id   uuid not null,
  org_id     uuid not null,
  action     text not null
    check (action in ('baseline', 'created', 'updated', 'deleted', 'hidden', 'restored')),
  actor_id   uuid references auth.users (id) on delete set null,
  actor_role text not null check (actor_role in ('organizer', 'moderator', 'system')),
  note       text,
  snapshot   jsonb,
  created_at timestamptz not null default now()
);
create index event_history_event_idx on event_history (event_id, id desc);
create index event_history_notices_idx on event_history (org_id, id desc)
  where actor_role = 'moderator';

alter table event_history enable row level security;
revoke all on event_history from anon, authenticated;
-- actor_id is left out: organizers see "a moderator", never who it was.
grant select (id, event_id, org_id, action, actor_role, note, snapshot, created_at)
  on event_history to authenticated;

create policy history_select on event_history for select to authenticated using (
  is_org_member(org_id)
  -- Moderators never get to read another organizer's drafts.
  or (is_moderator() and (
    snapshot is null
    or snapshot ->> 'status' = 'published'
    or snapshot ->> 'hidden_at' is not null
  ))
);

create function public.event_snapshot(p_event_id uuid)
returns jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(e) - 'created_at' - 'updated_at' || jsonb_build_object(
    'venue', (
      select jsonb_build_object('name', v.name, 'address', v.address, 'city', v.city)
      from venues v where v.id = e.venue_id
    ),
    'translations', coalesce((
      select jsonb_object_agg(t.locale, jsonb_build_object(
        'title', t.title, 'description', t.description, 'note', t.note
      ))
      from event_i18n t where t.event_id = e.id
    ), '{}'),
    'overrides', coalesce((
      select jsonb_object_agg(o.occ_date, jsonb_build_object(
        'status', o.status, 'start', o.override_start_local
      ))
      from occurrence_overrides o where o.event_id = e.id
    ), '{}')
  )
  from events e where e.id = p_event_id;
$$;
revoke execute on function public.event_snapshot(uuid) from public, anon, authenticated;

create function public.record_event_change()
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

  insert into event_history (event_id, org_id, action, actor_id, actor_role, note, snapshot)
  values (
    changed_id,
    owner_id,
    change,
    auth.uid(),
    case
      when auth.uid() is null then 'system'
      when change in ('hidden', 'restored') then 'moderator'
      when is_moderator() and not is_org_member(owner_id) then 'moderator'
      else 'organizer'
    end,
    case when change = 'hidden' then current_state ->> 'hidden_reason' end,
    current_state
  );
  return null;
end;
$$;

-- Deferred to commit, so one save makes one entry even though it writes many rows.
create constraint trigger events_record_change
  after insert or update or delete on events
  deferrable initially deferred
  for each row execute function public.record_event_change();
create constraint trigger event_i18n_record_change
  after insert or update or delete on event_i18n
  deferrable initially deferred
  for each row execute function public.record_event_change();
create constraint trigger overrides_record_change
  after insert or update or delete on occurrence_overrides
  deferrable initially deferred
  for each row execute function public.record_event_change();

-- Existing events need a starting point to compare their next change with.
insert into event_history (event_id, org_id, action, actor_role, snapshot)
select id, org_id, 'baseline', 'system', event_snapshot(id) from events;

-- ---------------------------------------------------------------------------
-- In-app notices are the moderator entries a member hasn't dismissed yet.
-- ---------------------------------------------------------------------------

create table notice_dismissals (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  history_id bigint not null references event_history (id) on delete cascade,
  primary key (user_id, history_id)
);
alter table notice_dismissals enable row level security;
revoke all on notice_dismissals from anon, authenticated;
grant select, insert on notice_dismissals to authenticated;
create policy dismissal_select on notice_dismissals for select to authenticated
  using (user_id = auth.uid());
create policy dismissal_insert on notice_dismissals for insert to authenticated
  with check (user_id = auth.uid());

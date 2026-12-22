-- Visitors report an event to the moderators. No name or address is stored.

create table event_reports (
  id          bigint generated always as identity primary key,
  event_id    uuid not null references events (id) on delete cascade,
  reason      text not null check (length(reason) between 1 and 1000),
  created_at  timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);
create index event_reports_open_idx on event_reports (event_id) where resolved_at is null;
create index event_reports_created_idx on event_reports (created_at);

-- Reports are written and resolved through the functions below only.
alter table event_reports enable row level security;
revoke all on event_reports from anon, authenticated;
grant select (id, event_id, reason, created_at, resolved_at) on event_reports to authenticated;
create policy report_select on event_reports for select to authenticated using (is_moderator());

-- Anyone can call this, so it caps how much a script can pile up.
create function public.report_event(p_event_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from events where id = p_event_id and status = 'published' and hidden_at is null
  ) then
    raise exception 'no visible event' using errcode = 'P0002';
  end if;
  if (select count(*) from event_reports where event_id = p_event_id and resolved_at is null) >= 20
    or (select count(*) from event_reports where created_at > now() - interval '1 hour') >= 100
  then
    raise exception 'too many reports' using errcode = '54000';
  end if;
  insert into event_reports (event_id, reason) values (p_event_id, trim(p_reason));
end;
$$;

create function public.resolve_report(p_report_id bigint)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_moderator() then
    raise exception 'moderators only' using errcode = '42501';
  end if;
  update event_reports set resolved_at = now(), resolved_by = auth.uid()
  where id = p_report_id and resolved_at is null;
end;
$$;

revoke execute on function public.report_event(uuid, text) from public;
revoke execute on function public.resolve_report(bigint) from public, anon;
grant execute on function public.report_event(uuid, text) to anon, authenticated;
grant execute on function public.resolve_report(bigint) to authenticated;

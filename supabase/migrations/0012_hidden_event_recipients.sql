-- Who to email when an event is hidden. Moderators only get addresses for an event
-- that is hidden right now, and hiding it is on record.

create function public.hidden_event_recipients(p_event_id uuid)
returns table (email text, locale text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_moderator() then
    raise exception 'moderators only' using errcode = '42501';
  end if;
  return query
    select u.email::text, u.raw_user_meta_data ->> 'locale'
    from events e
    join memberships m on m.org_id = e.org_id
    join auth.users u on u.id = m.user_id
    where e.id = p_event_id and e.hidden_at is not null and u.email is not null;
end;
$$;
revoke execute on function public.hidden_event_recipients(uuid) from public, anon;
grant execute on function public.hidden_event_recipients(uuid) to authenticated;

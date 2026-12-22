-- Who can hide, read and change what. Run with `pnpm db:test`.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- History is recorded at commit; this test never commits.
set constraints all immediate;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'other@example.test'),
  ('00000000-0000-0000-0000-00000000000c', 'moderator@example.test');
insert into moderators (user_id) values ('00000000-0000-0000-0000-00000000000c');
insert into organizations (id, name, slug) values
  ('10000000-0000-0000-0000-000000000001', 'Test org', 'test-org-moderation'),
  ('10000000-0000-0000-0000-000000000002', 'Second org', 'second-org-moderation');
insert into memberships (user_id, org_id, role) values
  ('00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-000000000001', 'owner');
insert into venues (id, org_id, name, address, lat, lng, city) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
   'Hall', 'Street 1', 49, 7, 'Town');
insert into events (id, org_id, venue_id, categories, status, rrule, dtstart_local,
  duration_minutes, price_kind, hero_photo) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
   '20000000-0000-0000-0000-000000000001', '{milonga}', 'published', 'FREQ=WEEKLY',
   '2026-10-10 20:30', 180, 'free', '10000000-0000-0000-0000-000000000001/events/40000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001',
   '20000000-0000-0000-0000-000000000001', '{milonga}', 'draft', 'FREQ=WEEKLY',
   '2026-10-10 20:30', 180, 'free', null);
insert into event_i18n (event_id, locale, title) values
  ('30000000-0000-0000-0000-000000000001', 'de', 'Milonga'),
  ('30000000-0000-0000-0000-000000000002', 'de', 'Entwurf');

create function pg_temp.sign_in(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims',
    case when p_user is null then '' else json_build_object('sub', p_user)::text end, true);
  select set_config('role', case when p_user is null then 'anon' else 'authenticated' end, true);
$$;
create function pg_temp.edited(p_status text, p_org int) returns jsonb language sql as $$
  select jsonb_build_object(
    'org_id', '10000000-0000-0000-0000-00000000000' || p_org,
    'venue_id', '20000000-0000-0000-0000-000000000001', 'categories', '["milonga"]'::jsonb,
    'tags', '[]'::jsonb, 'status', p_status, 'rrule', 'FREQ=WEEKLY',
    'dtstart_local', '2026-10-10T20:30', 'duration_minutes', 180, 'price_kind', 'free',
    'source_lang', 'de')
$$;
create function pg_temp.published_event() returns uuid language sql as
  $$ select '30000000-0000-0000-0000-000000000001'::uuid $$;
create function pg_temp.draft_event() returns uuid language sql as
  $$ select '30000000-0000-0000-0000-000000000002'::uuid $$;

-- Another organizer
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000b');
select is(is_moderator(), false, 'an organizer is not a moderator');
select throws_ok($$ select hide_event(pg_temp.published_event(), 'x') $$, '42501', null,
  'organizers cannot hide events');
select throws_ok($$ select * from hidden_event_recipients(pg_temp.published_event()) $$, '42501',
  null, 'or look up addresses');
select throws_ok(
  $$ insert into moderators (user_id) values ('00000000-0000-0000-0000-00000000000b') $$,
  '42501', null, 'nobody can make themselves a moderator');
select is_empty($$ select id from event_history where event_id = pg_temp.published_event() $$,
  'other organizers cannot read the history');

-- Moderator
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000c');
select is_empty($$ select id from events where id = pg_temp.draft_event() $$,
  'moderators cannot read drafts');
select is_empty($$ select id from event_history where event_id = pg_temp.draft_event()
    and snapshot is not null $$, 'nor the history of drafts');
select throws_ok($$ select hide_event(pg_temp.published_event(), '  ') $$, '23514', null,
  'hiding needs a reason');
select lives_ok($$ select hide_event(pg_temp.published_event(), 'Spam') $$, 'moderators can hide');
select results_eq($$ select email from hidden_event_recipients(pg_temp.published_event()) $$,
  $$ values ('owner@example.test') $$, 'moderators get addresses for a hidden event');
select is_empty($$ select * from hidden_event_recipients(pg_temp.draft_event()) $$,
  'but not for any other event');
select throws_ok($$ update event_history set note = 'x' $$, '42501', null,
  'moderators cannot change the history');
select throws_ok($$ delete from event_history $$, '42501', null, 'or delete it');
delete from events where id = pg_temp.published_event();
select isnt_empty($$ select id from events where id = pg_temp.published_event() $$,
  'moderators cannot delete events');

-- Moderator edits
select lives_ok($$ select save_event(pg_temp.published_event(), pg_temp.edited('published', 1),
  '[{"locale": "de", "title": "Milonga am Samstag"}]', 'Typo') $$, 'moderators can edit');
select results_eq(
  $$ select action, actor_role, note, snapshot #>> '{translations,de,title}' from event_history
     where event_id = pg_temp.published_event() order by id desc limit 1 $$,
  $$ values ('updated', 'moderator', 'Typo', 'Milonga am Samstag') $$,
  'edits are recorded with the note');
select save_event(pg_temp.published_event(),
  pg_temp.edited('published', 1) || '{"remove_photo": true}',
  '[{"locale": "de", "title": "Milonga am Samstag"}]', 'Not your photo');
select results_eq(
  $$ select note, snapshot ->> 'hero_photo' from event_history
     where event_id = pg_temp.published_event() order by id desc limit 1 $$,
  $$ values ('Not your photo', null::text) $$, 'removing a photo keeps the note');
select throws_ok($$ select save_event(pg_temp.published_event(), pg_temp.edited('draft', 1), '[]') $$,
  '42501', null, 'moderators cannot unpublish');
select throws_ok(
  $$ select save_event(pg_temp.published_event(), pg_temp.edited('published', 2), '[]') $$,
  '42501', null, 'or hand the event to another organizer');
select throws_ok($$ select save_event(pg_temp.draft_event(), pg_temp.edited('draft', 1), '[]') $$,
  'P0002', null, 'or edit drafts');
select throws_ok($$ select save_event(null, pg_temp.edited('published', 1), '[]') $$,
  '42501', null, 'or create events for others');
select results_eq(
  $$ with changed as (update venues set name = 'x'
       where id = '20000000-0000-0000-0000-000000000001' returning 1)
     select count(*)::int from changed $$, $$ values (0) $$, 'or change saved venues');

-- Visitor
select pg_temp.sign_in(null);
select is_empty($$ select id from events where id = pg_temp.published_event() $$,
  'visitors do not see hidden events');
select is_empty($$ select title from event_i18n where event_id = pg_temp.published_event() $$,
  'nor their texts');
select throws_ok($$ select id from event_history $$, '42501', null,
  'visitors cannot read the history');

-- Owner
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select results_eq(
  $$ select action, actor_role, note from event_history
     where event_id = pg_temp.published_event() and action = 'hidden' $$,
  $$ values ('hidden', 'moderator', 'Spam') $$, 'the owner sees who acted and why');
select throws_ok($$ select actor_id from event_history $$, '42501', null,
  'but not which moderator');
select throws_ok(
  $$ update events set hidden_at = null, hidden_reason = null where id = pg_temp.published_event() $$,
  '42501', null, 'the owner cannot unhide');
select throws_ok($$ select restore_event(pg_temp.published_event()) $$, '42501', null,
  'not even through the function');
update events set status = 'draft' where id = pg_temp.published_event();
update events set status = 'published' where id = pg_temp.published_event();
select pg_temp.sign_in(null);
select is_empty($$ select id from events where id = pg_temp.published_event() $$,
  'publishing again does not unhide');

-- Reports
select throws_ok($$ select report_event(pg_temp.published_event(), 'x') $$, 'P0002', null,
  'hidden events cannot be reported');
select throws_ok($$ select report_event(pg_temp.draft_event(), 'x') $$, 'P0002', null,
  'nor can drafts');
select throws_ok($$ insert into event_reports (event_id, reason)
  values (pg_temp.published_event(), 'x') $$, '42501', null, 'reports only go through the function');
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000c');
select restore_event(pg_temp.published_event());
select pg_temp.sign_in(null);
select lives_ok($$ select report_event(pg_temp.published_event(), 'Wrong address')
  from generate_series(1, 20) $$, 'visitors can report a public event');
select throws_ok($$ select report_event(pg_temp.published_event(), 'x') $$, '54000', null,
  'up to a limit');
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select is_empty($$ select id from event_reports $$, 'organizers cannot read reports');
select throws_ok($$ select resolve_report(1) $$, '42501', null, 'or resolve them');
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000c');
select resolve_report(id) from event_reports;
select is((select count(*)::int from event_reports where resolved_at is not null), 20,
  'moderators can read and resolve reports');
select hide_event(pg_temp.published_event(), 'Again');

-- Notices
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ insert into notice_dismissals (history_id)
  select id from event_history where actor_role = 'moderator' limit 1 $$, 'owners dismiss notices');
select throws_ok($$ insert into notice_dismissals (user_id, history_id)
  select '00000000-0000-0000-0000-00000000000b', min(id) from event_history $$, '42501', null,
  'only for themselves');

-- Restoring and deleting
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000c');
select lives_ok($$ select restore_event(pg_temp.published_event()) $$, 'moderators can restore');
select pg_temp.sign_in('00000000-0000-0000-0000-00000000000a');
delete from events where id = pg_temp.published_event();
select results_eq(
  $$ select action, actor_role from event_history
     where event_id = pg_temp.published_event() order by id desc limit 1 $$,
  $$ values ('deleted', 'organizer') $$, 'history outlives the event');

select * from finish();
rollback;

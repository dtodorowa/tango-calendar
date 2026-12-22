---
name: adr-0009-moderation
description: Moderators are rows in the database, hide events instead of deleting them, and every event change is recorded
metadata:
  type: reference
---

# ADR-0009: Moderation

**Status:** Accepted
**Date:** 2026-12-22

## Context

Events go live without review. Someone besides the super-admin has to be able to take
down spam and fix mistakes, and organizers must be able to see what was done to their
events. ADR-0003 calls for a separate, audited path across Orgs.

## Decision

- **Moderators are rows in `moderators`.** Row-Level Security reads the table through
  `is_moderator()`. Only the super-admin adds rows, in SQL.
- **Moderators hide events, they don't delete them.** `events.hidden_at` is separate from
  draft/published, so publishing again does not undo it. A reason is required.
- **Moderators can correct public events**, including texts, dates and venue, with an
  optional note to the organizer. They can't publish, unpublish, reassign or delete, and
  can take a photo off an event but not upload one.
- **The database records every event change** in `event_history`, as a full snapshot
  written when the transaction commits. The app has no write access to it. Entries
  outlive the event.
- **Organizers see the history and get a notice** in their area. They see "a moderator",
  not which one. The super-admin can look up `actor_id` in SQL.
- **Hiding also sends an email** to the organizer's members, because an organizer may not
  sign in for weeks. A database function gives a moderator those addresses, and only while
  the event is hidden. Everything else is an in-app notice.
- **Visitors can report an event** without signing in. We store the text but no contact
  details. The database caps open reports per event and reports per hour; Turnstile can
  follow if bots get through.

## Alternatives

- **Moderator emails in an env var:** RLS can't read it, so every moderator action would
  need the service-role key, and each change to the list a redeploy.
- **Setting events back to draft:** the organizer could publish again right away.
- **Logging in the app:** organizers can write through the Supabase API directly, which
  would leave gaps.

## Consequences

- A new column on `events` appears in the snapshots by itself. A new table holding event
  content needs its own `record_event_change()` trigger.
- History keeps event texts after deletion. An erasure request has to clear
  `event_history` too (see supabase/README.md).
- Replaced or removed photos are deleted from storage, so history shows that a photo
  changed but can't bring it back.

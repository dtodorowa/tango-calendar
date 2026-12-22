// Moderation data access. Runs as the signed-in user: the database functions and
// policies in 0010_moderation.sql decide who may do what (ADR-0009).

import {
  describeChanges,
  HISTORY_ACTIONS,
  HISTORY_ROLES,
  parseSnapshot,
  type EventSnapshot,
  type FieldChange,
  type HistoryAction,
  type HistoryRole
} from '$lib/event-history';
import { EVENT_SELECT, type EventRow } from './data/rows';
import { toDashboardEvents, type DashboardEvent } from './organizer';
import type { AppSupabaseClient } from './supabase';

const HISTORY_LIMIT = 20;
const NOTICE_LIMIT = 20;

export async function isModerator(client: AppSupabaseClient): Promise<boolean> {
  const { data, error } = await client.rpc('is_moderator');
  if (error) throw error;
  return data;
}

export async function hideEvent(
  client: AppSupabaseClient,
  id: string,
  reason: string
): Promise<void> {
  const { error } = await client.rpc('hide_event', { p_event_id: id, p_reason: reason });
  if (error) throw error;
}

export async function restoreEvent(client: AppSupabaseClient, id: string): Promise<void> {
  const { error } = await client.rpc('restore_event', { p_event_id: id });
  if (error) throw error;
}

/** Every organizer's published or hidden events, for the moderation page. */
export async function listModerationEvents(client: AppSupabaseClient): Promise<DashboardEvent[]> {
  const { data, error } = await client
    .from('events')
    .select(EVENT_SELECT)
    .or('status.eq.published,hidden_at.not.is.null')
    .order('created_at', { ascending: false })
    .returns<EventRow[]>();
  if (error) throw error;
  return toDashboardEvents(data);
}

export interface HistoryEntry {
  id: number;
  action: HistoryAction;
  role: HistoryRole;
  note: string | null;
  createdAt: string;
  changes: FieldChange[];
}

function toAction(value: string): HistoryAction {
  return HISTORY_ACTIONS.find((action) => action === value) ?? 'updated';
}

function toRole(value: string): HistoryRole {
  return HISTORY_ROLES.find((role) => role === value) ?? 'system';
}

/** Newest first. */
export async function listHistory(
  client: AppSupabaseClient,
  eventId: string
): Promise<HistoryEntry[]> {
  const { data, error } = await client
    .from('event_history')
    .select('id, action, actor_role, note, snapshot, created_at')
    .eq('event_id', eventId)
    .order('id', { ascending: false })
    // One extra row, so the oldest entry shown still has something to compare with.
    .limit(HISTORY_LIMIT + 1);
  if (error) throw error;

  const snapshots = data.map((row) => parseSnapshot(row.snapshot));
  return data.slice(0, HISTORY_LIMIT).map((row, index) => {
    const after = snapshots[index];
    const before = snapshots[index + 1];
    return {
      id: row.id,
      action: toAction(row.action),
      role: toRole(row.actor_role),
      note: row.note,
      createdAt: row.created_at,
      changes: before && after ? describeChanges(before, after) : []
    };
  });
}

export interface ModerationNotice {
  id: number;
  eventId: string;
  action: HistoryAction;
  note: string | null;
  createdAt: string;
  snapshot: EventSnapshot;
}

/** What moderators did to these organizers' events, minus what this user dismissed. */
export async function listNotices(
  client: AppSupabaseClient,
  orgIds: string[]
): Promise<ModerationNotice[]> {
  if (orgIds.length === 0) return [];
  const { data, error } = await client
    .from('event_history')
    .select('id, event_id, action, note, snapshot, created_at, notice_dismissals ( history_id )')
    .in('org_id', orgIds)
    .eq('actor_role', 'moderator')
    .is('notice_dismissals', null)
    .order('id', { ascending: false })
    .limit(NOTICE_LIMIT);
  if (error) throw error;
  return data.flatMap((row) => {
    const snapshot = parseSnapshot(row.snapshot);
    if (!snapshot) return [];
    return [
      {
        id: row.id,
        eventId: row.event_id,
        action: toAction(row.action),
        note: row.note,
        createdAt: row.created_at,
        snapshot
      }
    ];
  });
}

export async function dismissNotice(client: AppSupabaseClient, historyId: number): Promise<void> {
  const { error } = await client
    .from('notice_dismissals')
    .upsert({ history_id: historyId }, { ignoreDuplicates: true });
  if (error) throw error;
}

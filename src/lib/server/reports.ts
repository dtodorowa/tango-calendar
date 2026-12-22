// Visitor reports about events (supabase/migrations/0013_event_reports.sql).
import type { ErrorCode } from '$lib/i18n/dashboard';
import type { AppSupabaseClient } from './supabase';

const TOO_MANY_REPORTS = '54000';
const REPORT_LIMIT = 100;

/** Null when the report was stored. */
export async function reportEvent(
  client: AppSupabaseClient,
  eventId: string,
  reason: string
): Promise<ErrorCode | null> {
  const { error } = await client.rpc('report_event', { p_event_id: eventId, p_reason: reason });
  if (!error) return null;
  return error.code === TOO_MANY_REPORTS ? 'rateLimited' : 'generic';
}

export interface EventReport {
  id: number;
  eventId: string;
  reason: string;
  createdAt: string;
}

/** Open reports, oldest first. */
export async function listOpenReports(client: AppSupabaseClient): Promise<EventReport[]> {
  const { data, error } = await client
    .from('event_reports')
    .select('id, event_id, reason, created_at')
    .is('resolved_at', null)
    .order('id')
    .limit(REPORT_LIMIT);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    eventId: row.event_id,
    reason: row.reason,
    createdAt: row.created_at
  }));
}

export async function countOpenReports(client: AppSupabaseClient): Promise<number> {
  const { count, error } = await client
    .from('event_reports')
    .select('id', { count: 'exact', head: true })
    .is('resolved_at', null);
  if (error) throw error;
  return count ?? 0;
}

export async function resolveReport(client: AppSupabaseClient, id: number): Promise<void> {
  const { error } = await client.rpc('resolve_report', { p_report_id: id });
  if (error) throw error;
}

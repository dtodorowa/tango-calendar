import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { EventFormValues } from '$lib/event-form';
import { expandSeries } from '$lib/recurrence';
import { requireOrganizer } from '$lib/server/auth';
import { emailFrom, lettermintToken } from '$lib/server/env';
import { emailHiddenEvent } from '$lib/server/hidden-email';
import { saveEventAction } from '$lib/server/event-actions';
import { removeImage } from '$lib/server/media';
import { hideEvent, listHistory, restoreEvent } from '$lib/server/moderation';
import {
  cancelOccurrence,
  deleteEvent,
  getEditableEvent,
  listVenues,
  restoreOccurrence
} from '$lib/server/organizer';
import { addDays, localDateKey } from '$lib/time';
import { hideReasonSchema } from '$lib/validation';
import type { ErrorCode } from '$lib/i18n/dashboard';

const UPCOMING_DAYS = 84;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const load: PageServerLoad = async ({ locals, params, parent, url, depends }) => {
  depends('app:dashboard-event');
  const { configured, memberships, isModerator } = await parent();
  if (!configured || !locals.supabase) error(503, 'Supabase is not configured');

  const orgIds = memberships.map((membership) => membership.organization.id);
  const editable = await getEditableEvent(locals.supabase, params.id, { orgIds, isModerator });
  if (!editable) error(404, 'Event not found');
  const isOwnEvent = orgIds.includes(editable.entry.series.orgId);

  const [venues, history] = await Promise.all([
    listVenues(locals.supabase, isOwnEvent ? orgIds : [editable.entry.series.orgId]),
    listHistory(locals.supabase, params.id)
  ]);

  // Expand with only the "moved" overrides so cancelled dates still show up here,
  // flagged, and can be restored.
  const { series, overrides } = editable.entry;
  const todayKey = localDateKey(new Date());
  const cancelled = new Set(overrides.filter((o) => o.status === 'cancelled').map((o) => o.date));
  const dates = expandSeries(
    series,
    overrides.filter((o) => o.status === 'moved'),
    todayKey,
    addDays(todayKey, UPCOMING_DAYS)
  ).map((occurrence) => ({
    dateKey: occurrence.dateKey,
    start: occurrence.start.toISOString(),
    cancelled: cancelled.has(occurrence.dateKey)
  }));

  // Saved without its translations: stay on automatic, so saving again retries.
  const translationFailed = url.searchParams.has('translationFailed');
  const values: EventFormValues = translationFailed
    ? { ...editable.values, translationMode: 'auto' }
    : editable.values;

  return {
    eventId: series.id,
    status: series.status,
    organizer: editable.entry.org,
    isOwnEvent,
    hiddenReason: editable.hiddenReason,
    history,
    values,
    photo: series.heroPhoto ?? null,
    venues,
    dates,
    saved: url.searchParams.has('saved'),
    translationFailed,
    photoFailed: url.searchParams.has('photoFailed')
  };
};

async function overrideAction(
  event: Parameters<Actions[string]>[0],
  apply: typeof cancelOccurrence
) {
  const { client, orgIds, isModerator } = await requireOrganizer(event.locals, event.url);
  const date = String((await event.request.formData()).get('date') ?? '');
  if (!DATE_KEY.test(date)) return fail(400, { overrideError: true });
  if (!(await getEditableEvent(client, event.params.id!, { orgIds, isModerator })))
    error(404, 'Event not found');
  await apply(client, event.params.id!, date);
  return { overrideDone: date };
}

export const actions: Actions = {
  save: (event) => saveEventAction(event, event.params.id),

  cancelDate: (event) => overrideAction(event, cancelOccurrence),
  restoreDate: (event) => overrideAction(event, restoreOccurrence),

  hide: async ({ request, locals, params, url, fetch }) => {
    const { client, isModerator } = await requireOrganizer(locals, url);
    if (!isModerator) error(403, 'Moderators only');
    const reason = String((await request.formData()).get('reason') ?? '');
    const parsed = hideReasonSchema.safeParse(reason);
    if (!parsed.success) {
      return fail(400, { reason, hideError: parsed.error.issues[0].message as ErrorCode });
    }
    try {
      await hideEvent(client, params.id, parsed.data);
    } catch {
      return fail(500, { reason, hideError: 'generic' as ErrorCode });
    }
    if (!lettermintToken || !emailFrom) return { moderated: 'hidden' as const };

    // The event is hidden either way; a failed email only changes what we report.
    const emailed = await emailHiddenEvent(
      client,
      { id: params.id, reason: parsed.data, url: `${url.origin}/dashboard/events/${params.id}` },
      { token: lettermintToken, from: emailFrom, fetchFn: fetch }
    ).catch(() => false);
    return { moderated: 'hidden' as const, emailed };
  },

  restore: async ({ locals, params, url }) => {
    const { client, isModerator } = await requireOrganizer(locals, url);
    if (!isModerator) error(403, 'Moderators only');
    try {
      await restoreEvent(client, params.id);
    } catch {
      return fail(500, { hideError: 'generic' as ErrorCode });
    }
    return { moderated: 'restored' as const };
  },

  delete: async ({ locals, params, url }) => {
    const { client, orgIds } = await requireOrganizer(locals, url);
    const existing = await getEditableEvent(client, params.id, { orgIds, isModerator: false });
    if (!existing) error(404, 'Event not found');
    await deleteEvent(client, params.id);
    await removeImage(client, existing.heroPhotoKey, 'events');
    redirect(303, '/dashboard');
  }
};

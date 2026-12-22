import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireOrganizer } from '$lib/server/auth';
import { toEventSummary } from '$lib/server/event-summary';
import { listModerationEvents } from '$lib/server/moderation';
import { listOpenReports, resolveReport } from '$lib/server/reports';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
  depends('app:moderation');
  const { isModerator } = await parent();
  if (!isModerator || !locals.supabase) error(404, 'Not found');

  const [moderationEvents, reports] = await Promise.all([
    listModerationEvents(locals.supabase),
    listOpenReports(locals.supabase)
  ]);
  const events = moderationEvents.map(toEventSummary);
  const titles = new Map(events.map((event) => [event.id, event.title]));
  return {
    reports: reports.map((report) => ({ ...report, title: titles.get(report.eventId) ?? null })),
    hidden: events.filter((event) => event.status === 'hidden'),
    published: events.filter((event) => event.status !== 'hidden')
  };
};

export const actions: Actions = {
  resolveReport: async ({ request, locals, url }) => {
    const { client, isModerator } = await requireOrganizer(locals, url);
    if (!isModerator) error(403, 'Moderators only');
    const reportId = Number((await request.formData()).get('reportId'));
    if (!Number.isSafeInteger(reportId) || reportId < 1) error(400, 'Invalid report');
    await resolveReport(client, reportId);
  }
};

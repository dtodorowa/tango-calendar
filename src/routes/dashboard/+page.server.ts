import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireOrganizer } from '$lib/server/auth';
import { readOrganizerForm } from '$lib/server/forms';
import { finishImageChange, prepareImage, readImageChange } from '$lib/server/media';
import { toEventSummary } from '$lib/server/event-summary';
import { dismissNotice, listNotices } from '$lib/server/moderation';
import { countOpenReports } from '$lib/server/reports';
import { createOrganization, listOrganizerEvents, updateOrganization } from '$lib/server/organizer';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
  depends('app:dashboard-home');
  const { configured, memberships, isModerator } = await parent();
  if (!configured || !locals.supabase) return { events: [], notices: [], openReports: 0 };

  const orgIds = memberships.map((membership) => membership.organization.id);
  const [events, notices, openReports] = await Promise.all([
    listOrganizerEvents(locals.supabase, orgIds),
    listNotices(locals.supabase, orgIds),
    isModerator ? countOpenReports(locals.supabase) : 0
  ]);
  return {
    events: events.map(toEventSummary),
    notices,
    openReports
  };
};

export const actions: Actions = {
  dismissNotice: async ({ request, locals, url }) => {
    const { client } = await requireOrganizer(locals, url);
    const noticeId = Number((await request.formData()).get('noticeId'));
    if (!Number.isSafeInteger(noticeId) || noticeId < 1) error(400, 'Invalid notice');
    await dismissNotice(client, noticeId);
  },

  createOrganizer: async ({ request, locals, url }) => {
    const { client } = await requireOrganizer(locals, url);
    const form = await request.formData();
    const result = readOrganizerForm(form);
    if (!result.ok) return fail(400, result);
    let organizationId: string;
    try {
      organizationId = (await createOrganization(client, result.input)).id;
    } catch {
      return fail(500, {
        ok: false as const,
        values: result.values,
        errors: {},
        formError: 'generic' as const
      });
    }
    // The logo's folder is the org id, so it can only be stored once the org exists.
    // A failed logo doesn't undo the signup; it can be added from the profile page.
    const logo = await prepareImage(client, organizationId, 'logo', readImageChange(form, 'logo'));
    if (!('error' in logo) && logo.key) {
      try {
        await updateOrganization(client, organizationId, null, logo.key);
      } catch {
        await finishImageChange(client, 'logo', logo, null, false);
      }
    }
    redirect(303, '/dashboard/events/new');
  }
};

import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { ErrorCode } from '$lib/i18n/dashboard';
import { eventSource, expandAll } from '$lib/server/data';
import { isModerator } from '$lib/server/moderation';
import { reportEvent } from '$lib/server/reports';
import { addDays, localDateKey } from '$lib/time';
import { reportReasonSchema } from '$lib/validation';

const UPCOMING_DAYS = 84;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const load: PageServerLoad = async ({ params, url, locals, depends }) => {
  depends('app:event');

  const entry = await eventSource(locals).getPublishedSeries(params.id);
  if (!entry) error(404, 'Event not found');
  const { series, org, venue } = entry;

  const canModerate =
    locals.supabase && (await locals.getUser()) ? await isModerator(locals.supabase) : false;

  const todayKey = localDateKey(new Date());
  const upcoming = expandAll([entry], {
    startKey: todayKey,
    endKey: addDays(todayKey, UPCOMING_DAYS)
  });

  // A shared link may point at a past date; resolve it on its own.
  const requested = url.searchParams.get('date');
  const requestedKey = requested && DATE_KEY.test(requested) ? requested : null;
  const selected =
    (requestedKey &&
      (upcoming.find((o) => o.dateKey === requestedKey) ??
        expandAll([entry], { startKey: requestedKey, endKey: requestedKey })[0])) ||
    upcoming[0] ||
    null;

  return {
    canModerate,
    canReport: locals.supabase !== null,
    event: {
      id: series.id,
      title: series.title,
      description: series.description,
      categories: series.categories,
      tags: series.tags,
      price: series.price,
      note: series.note ?? null,
      heroPhoto: series.heroPhoto ?? null,
      org,
      venue
    },
    selected,
    upcoming
  };
};

export const actions: Actions = {
  report: async ({ request, locals, params }) => {
    if (!locals.supabase) return fail(503, { reportError: 'notConfigured' as ErrorCode });
    const form = await request.formData();
    // The hidden field was filled in, so this is a bot. Let it think it worked.
    if (form.get('website')) return { reported: true };

    const parsed = reportReasonSchema.safeParse(form.get('reason') ?? '');
    if (!parsed.success) {
      return fail(400, { reportError: parsed.error.issues[0].message as ErrorCode });
    }
    const reportError = await reportEvent(locals.supabase, params.id, parsed.data);
    if (reportError) {
      return fail(reportError === 'rateLimited' ? 429 : 500, { reportError });
    }
    return { reported: true };
  }
};

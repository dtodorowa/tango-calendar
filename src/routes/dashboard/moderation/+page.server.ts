import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { toEventSummary } from '$lib/server/event-summary';
import { listModerationEvents } from '$lib/server/moderation';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
  depends('app:moderation');
  const { isModerator } = await parent();
  if (!isModerator || !locals.supabase) error(404, 'Not found');

  const events = (await listModerationEvents(locals.supabase)).map(toEventSummary);
  return {
    hidden: events.filter((event) => event.status === 'hidden'),
    published: events.filter((event) => event.status !== 'hidden')
  };
};

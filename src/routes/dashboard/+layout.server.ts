import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { deeplApiKey } from '$lib/server/env';
import { isModerator } from '$lib/server/moderation';
import { listMemberships } from '$lib/server/organizer';

export const load: LayoutServerLoad = async ({ locals, url, depends }) => {
  depends('app:dashboard');
  const canTranslate = Boolean(deeplApiKey);
  if (!locals.supabase) {
    return {
      configured: false as const,
      memberships: [],
      isModerator: false,
      userEmail: null,
      canTranslate
    };
  }

  const user = await locals.getUser();
  if (!user) redirect(303, `/login?next=${encodeURIComponent(url.pathname + url.search)}`);

  const [memberships, moderator] = await Promise.all([
    listMemberships(locals.supabase, user.id),
    isModerator(locals.supabase)
  ]);
  return {
    configured: true as const,
    memberships,
    isModerator: moderator,
    userEmail: user.email ?? null,
    canTranslate
  };
};

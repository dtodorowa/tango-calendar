import { error, redirect } from '@sveltejs/kit';
import type { User } from '@supabase/supabase-js';
import { isModerator } from './moderation';
import { listMemberships, type EventScope, type Membership } from './organizer';
import type { AppSupabaseClient } from './supabase';

export interface OrganizerContext extends EventScope {
  client: AppSupabaseClient;
  user: User;
  memberships: Membership[];
}

/**
 * For form actions, which don't get layout data: signed in, Supabase configured,
 * and the caller's memberships. RLS still guards every write; the org list only
 * gives friendlier errors.
 */
export async function requireOrganizer(locals: App.Locals, url: URL): Promise<OrganizerContext> {
  if (!locals.supabase) error(503, 'Supabase is not configured');
  const user = await locals.getUser();
  if (!user) redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  const [memberships, moderator] = await Promise.all([
    listMemberships(locals.supabase, user.id),
    isModerator(locals.supabase)
  ]);
  return {
    client: locals.supabase,
    user,
    memberships,
    isModerator: moderator,
    orgIds: memberships.map((membership) => membership.organization.id)
  };
}

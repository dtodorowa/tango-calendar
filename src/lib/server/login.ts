// Shared by /login and both ways of finishing a sign-in: the email link on
// /auth/confirm and Google on /auth/callback.
import type { Cookies } from '@sveltejs/kit';
import type { User } from '@supabase/supabase-js';
import type { Locale } from '$lib/types';
import { safeNext } from '$lib/validation';
import type { AppSupabaseClient } from './supabase';

/** Where to go after sign-in, set by the login form that started it. */
export const NEXT_COOKIE = 'login_next';

/**
 * Neither the email link nor the Google redirect can carry `next`, so park it here.
 * Opened on another device, an email link just lands on the default page.
 */
export function rememberNext(cookies: Cookies, next: string | null): void {
  cookies.set(NEXT_COOKIE, safeNext(next), {
    path: '/',
    maxAge: 60 * 60,
    httpOnly: true,
    sameSite: 'lax'
  });
}

/**
 * Remember the language for the next sign-in email. Best effort: a failure here
 * only means the next email falls back to the previous locale.
 */
export async function updateLocale(
  client: AppSupabaseClient,
  user: User | null | undefined,
  locale: Locale
): Promise<void> {
  if (user && user.user_metadata.locale !== locale) {
    await client.auth.updateUser({ data: { locale } });
  }
}

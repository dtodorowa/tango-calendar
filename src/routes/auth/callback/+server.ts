import { error, redirect } from '@sveltejs/kit';
import { NEXT_COOKIE, updateLocale } from '$lib/server/login';
import { safeNext } from '$lib/validation';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals, url, cookies }) => {
  if (!locals.supabase) error(503, 'Supabase is not configured');

  // No code means the person cancelled at Google or the provider refused.
  const code = url.searchParams.get('code');
  if (!code) redirect(303, '/login?failed');

  const { data, error: authError } = await locals.supabase.auth.exchangeCodeForSession(code);
  if (authError) redirect(303, '/login?failed');

  await updateLocale(locals.supabase, data.user, locals.locale);
  const next = safeNext(cookies.get(NEXT_COOKIE));
  cookies.delete(NEXT_COOKIE, { path: '/' });
  redirect(303, next);
};

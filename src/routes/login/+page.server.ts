import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { ErrorCode } from '$lib/i18n/dashboard';
import { isGoogleLoginEnabled } from '$lib/server/env';
import { rememberNext } from '$lib/server/login';
import { emailSchema, safeNext } from '$lib/validation';

export const load: PageServerLoad = async ({ locals, url }) => {
  const next = safeNext(url.searchParams.get('next'));
  if (await locals.getUser()) redirect(303, next);
  return {
    configured: Boolean(locals.supabase),
    googleEnabled: isGoogleLoginEnabled(),
    next,
    linkError: returnedError(url)
  };
};

// /auth/confirm and /auth/callback send people back here when sign-in didn't finish.
function returnedError(url: URL): ErrorCode | null {
  if (url.searchParams.has('expired')) return 'invalidLink';
  if (url.searchParams.has('failed')) return 'generic';
  return null;
}

function authErrorCode(status: number | undefined): ErrorCode {
  return status === 429 ? 'rateLimited' : 'generic';
}

export const actions: Actions = {
  // Email a sign-in link; /auth/confirm finishes the login. New addresses get an
  // account on first use.
  send: async ({ request, locals, url, cookies }) => {
    if (!locals.supabase) return fail(503, { step: 'email', error: 'notConfigured' as ErrorCode });
    const form = await request.formData();
    const parsed = emailSchema.safeParse(form.get('email') ?? '');
    if (!parsed.success) {
      return fail(400, {
        step: 'email',
        email: String(form.get('email') ?? ''),
        error: parsed.error.issues[0].message as ErrorCode
      });
    }

    const { error } = await locals.supabase.auth.signInWithOtp({
      email: parsed.data,
      // The email template reads `.Data.locale`, but Supabase only stores `data` when it
      // creates the account. Returning users get the locale saved at their last login.
      options: { shouldCreateUser: true, data: { locale: locals.locale } }
    });
    if (error) {
      return fail(error.status ?? 500, {
        step: 'email',
        email: parsed.data,
        error: authErrorCode(error.status)
      });
    }
    rememberNext(cookies, url.searchParams.get('next'));
    return { step: 'sent', email: parsed.data };
  },

  google: async ({ locals, url, cookies }) => {
    if (!locals.supabase || !isGoogleLoginEnabled()) {
      return fail(503, { step: 'email', error: 'notConfigured' as ErrorCode });
    }
    const { data, error } = await locals.supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${url.origin}/auth/callback` }
    });
    if (error) return fail(500, { step: 'email', error: 'generic' as ErrorCode });
    rememberNext(cookies, url.searchParams.get('next'));
    redirect(303, data.url);
  }
};

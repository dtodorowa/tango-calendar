// Runtime env access (dynamic, so a missing .env never breaks the build).
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

export const supabaseUrl = publicEnv.PUBLIC_SUPABASE_URL ?? '';
export const supabaseAnonKey = publicEnv.PUBLIC_SUPABASE_ANON_KEY ?? '';
export const supabaseServiceKey = privateEnv.SUPABASE_SERVICE_ROLE_KEY ?? '';
/** Empty hides the translate button in the event form. */
export const deeplApiKey = privateEnv.DEEPL_API_KEY ?? '';
/** Both empty turns off emails to organizers; sign-in emails go through Supabase. */
export const lettermintToken = privateEnv.LETTERMINT_API_TOKEN ?? '';
export const emailFrom = privateEnv.EMAIL_FROM ?? '';

/** Off until the Google client and the Supabase provider exist (ADR-0008). */
export function isGoogleLoginEnabled(): boolean {
  return isSupabaseConfigured() && publicEnv.PUBLIC_GOOGLE_LOGIN === 'true';
}

/** True once a real Supabase project is wired up; until then the spike uses fixtures. */
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

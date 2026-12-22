import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { ErrorCode } from '$lib/i18n/dashboard';
import { requireOrganizer } from '$lib/server/auth';
import { deeplApiKey } from '$lib/server/env';
import { translateEventText } from '$lib/server/translate';
import { translateRequestSchema } from '$lib/validation';

const failure = (status: number, code: ErrorCode) => json({ error: code }, { status });

/** Used by the event form only; not part of the public read API. */
export const POST: RequestHandler = async ({ locals, url, request, fetch }) => {
  const { orgIds, isModerator } = await requireOrganizer(locals, url);
  if (orgIds.length === 0 && !isModerator) error(403, 'Organizers only');
  if (!deeplApiKey) return failure(503, 'translationFailed');

  const parsed = translateRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure(400, 'generic');

  const { sourceLang, targets, ...source } = parsed.data;
  const result = await translateEventText(
    sourceLang,
    source,
    { apiKey: deeplApiKey, fetchFn: fetch },
    targets
  );
  return 'error' in result ? failure(502, result.error) : json(result);
};

// Event text translation via DeepL. The key and fetch come in as arguments, so
// this is testable without env or network.

import type { TranslationValues } from '$lib/event-form';
import type { ErrorCode } from '$lib/i18n/dashboard';
import { LOCALES, type Locale } from '$lib/types';
import { TEXT_LIMITS, type EventInput } from '$lib/validation';

export type EventTranslations = Partial<Record<Locale, TranslationValues>>;
export type TranslateResult = { translations: EventTranslations } | { error: ErrorCode };

type DeeplOptions = { apiKey: string; fetchFn: typeof fetch };

const FIELDS = ['title', 'description', 'note'] as const;
const TARGET_CODES: Record<Locale, string> = { de: 'DE', en: 'EN-GB', fr: 'FR' };
const TIMEOUT_MS = 15_000;
const QUOTA_EXCEEDED = 456;

/** DeepL serves free-plan keys, which end in ":fx", from a separate host. */
function endpointFor(apiKey: string): string {
  const host = apiKey.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  return `https://${host}/v2/translate`;
}

function errorFor(status: number): ErrorCode {
  if (status === QUOTA_EXCEEDED) return 'translationQuota';
  if (status === 429) return 'rateLimited';
  return 'translationFailed';
}

function readTexts(data: unknown, expected: number): string[] | null {
  const items = (data as { translations?: { text?: unknown }[] } | null)?.translations;
  if (!Array.isArray(items) || items.length !== expected) return null;
  const texts = items.map((item) => item?.text);
  return texts.every((text) => typeof text === 'string') ? texts : null;
}

async function translateInto(
  target: Locale,
  sourceLang: Locale,
  source: TranslationValues,
  { apiKey, fetchFn }: DeeplOptions
): Promise<{ values: TranslationValues } | { error: ErrorCode }> {
  const filled = FIELDS.filter((field) => source[field].trim());

  let texts: string[] | null;
  try {
    const response = await fetchFn(endpointFor(apiKey), {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: filled.map((field) => source[field]),
        source_lang: sourceLang.toUpperCase(),
        target_lang: TARGET_CODES[target],
        // Each text is translated on its own; the context tells DeepL what a short title is about.
        context: `${source.title}\n${source.description}`,
        // The site says "du" and "tu".
        formality: 'prefer_less'
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    if (!response.ok) return { error: errorFor(response.status) };
    texts = readTexts(await response.json(), filled.length);
  } catch {
    return { error: 'translationFailed' };
  }
  if (!texts) return { error: 'translationFailed' };

  const values: TranslationValues = { title: '', description: '', note: '' };
  for (const [index, field] of filled.entries()) {
    values[field] = texts[index].slice(0, TEXT_LIMITS[field]);
  }
  return { values };
}

/** Translate an event's texts into the target locales. All or nothing. */
export async function translateEventText(
  sourceLang: Locale,
  source: TranslationValues,
  options: DeeplOptions,
  requested: readonly Locale[] = LOCALES
): Promise<TranslateResult> {
  const targets = requested.filter((locale) => locale !== sourceLang);
  const results = await Promise.all(
    targets.map((target) => translateInto(target, sourceLang, source, options))
  );

  const translations: EventTranslations = {};
  for (const [index, result] of results.entries()) {
    if ('error' in result) return { error: result.error };
    translations[targets[index]] = result.values;
  }
  return { translations };
}

export type StoredTranslation = TranslationValues & { locale: Locale; isHandEdited: boolean };

/**
 * The texts to store for a saved event. In "auto" mode, languages without a title
 * get translated. `options` is null when DeepL isn't configured. A failed
 * translation still returns the rest, so it never blocks saving.
 */
export async function textsToStore(
  input: Pick<EventInput, 'sourceLang' | 'translations' | 'translationMode' | 'handEdited'>,
  options: DeeplOptions | null
): Promise<{ texts: StoredTranslation[]; failed: boolean }> {
  const { sourceLang, translations, translationMode, handEdited } = input;
  const locales = translationMode === 'original' ? [sourceLang] : LOCALES;
  const texts = locales.flatMap((locale): StoredTranslation[] => {
    const { title, description, note } = translations[locale];
    if (!title) return [];
    const isHandEdited = locale === sourceLang || handEdited.includes(locale);
    return [{ locale, title, description: description ?? '', note: note ?? '', isHandEdited }];
  });

  const source = texts.find((text) => text.locale === sourceLang);
  const missing = locales.filter((locale) => !translations[locale].title);
  if (!options || !source || missing.length === 0) return { texts, failed: false };

  const { title, description, note } = source;
  const result = await translateEventText(
    sourceLang,
    { title, description, note },
    options,
    missing
  );
  if ('error' in result) return { texts, failed: true };
  for (const locale of missing) {
    const translated = result.translations[locale];
    if (translated) texts.push({ locale, ...translated, isHandEdited: false });
  }
  return { texts, failed: false };
}

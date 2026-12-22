import { describe, expect, it, vi } from 'vitest';
import { textsToStore, translateEventText } from './translate';

const source = { title: 'Milonga im Park', description: 'Bring Wasser mit.', note: '' };

type DeeplBody = { text: string[]; source_lang: string; target_lang: string };

function fakeDeepl() {
  return vi.fn<typeof fetch>(async (_url, init) => {
    const body = JSON.parse(String(init?.body)) as DeeplBody;
    return Response.json({
      translations: body.text.map((text) => ({ text: `${body.target_lang}: ${text}` }))
    });
  });
}

describe('translateEventText', () => {
  it('fills both other languages and leaves empty fields empty', async () => {
    const fetchFn = fakeDeepl();
    const result = await translateEventText('de', source, { apiKey: 'key', fetchFn });

    expect(result).toEqual({
      translations: {
        en: { title: 'EN-GB: Milonga im Park', description: 'EN-GB: Bring Wasser mit.', note: '' },
        fr: { title: 'FR: Milonga im Park', description: 'FR: Bring Wasser mit.', note: '' }
      }
    });
    const body = JSON.parse(String(fetchFn.mock.calls[0][1]?.body)) as DeeplBody;
    expect(body.source_lang).toBe('DE');
    expect(body.text).toEqual([source.title, source.description]);
  });

  it('keeps fields aligned when a middle one is empty', async () => {
    const result = await translateEventText(
      'en',
      { title: 'A', description: ' ', note: 'C' },
      { apiKey: 'key', fetchFn: fakeDeepl() }
    );
    expect(result).toMatchObject({
      translations: { de: { title: 'DE: A', description: '', note: 'DE: C' } }
    });
  });

  it.each([
    ['key:fx', 'https://api-free.deepl.com/v2/translate'],
    ['key', 'https://api.deepl.com/v2/translate']
  ])('picks the host for %s', async (apiKey, url) => {
    const fetchFn = fakeDeepl();
    await translateEventText('de', source, { apiKey, fetchFn });
    expect(fetchFn.mock.calls[0][0]).toBe(url);
  });

  it.each([
    [456, 'translationQuota'],
    [429, 'rateLimited'],
    [403, 'translationFailed']
  ])('maps status %i to %s', async (status, error) => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response('{}', { status }));
    expect(await translateEventText('de', source, { apiKey: 'key', fetchFn })).toEqual({ error });
  });

  it('reports network failures and unexpected answers', async () => {
    const offline = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline'));
    const odd = vi.fn<typeof fetch>(async () => Response.json({ translations: [] }));
    for (const fetchFn of [offline, odd]) {
      expect(await translateEventText('de', source, { apiKey: 'key', fetchFn })).toEqual({
        error: 'translationFailed'
      });
    }
  });
});

describe('textsToStore', () => {
  const none = { title: null, description: null, note: null };
  const input = {
    sourceLang: 'de' as const,
    translations: {
      de: { title: 'Milonga', description: null, note: null },
      en: { title: 'My own title', description: null, note: null },
      fr: none
    },
    translationMode: 'auto' as const,
    handEdited: ['en' as const]
  };

  it('translates only the languages without text', async () => {
    const fetchFn = fakeDeepl();
    const { texts, failed } = await textsToStore(input, { apiKey: 'key', fetchFn });

    expect(failed).toBe(false);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(texts).toEqual([
      { locale: 'de', title: 'Milonga', description: '', note: '', isHandEdited: true },
      { locale: 'en', title: 'My own title', description: '', note: '', isHandEdited: true },
      { locale: 'fr', title: 'FR: Milonga', description: '', note: '', isHandEdited: false }
    ]);
  });

  it('stores only the original when the organizer wants that', async () => {
    const fetchFn = fakeDeepl();
    const { texts } = await textsToStore(
      { ...input, translationMode: 'original' },
      { apiKey: 'key', fetchFn }
    );
    expect(texts.map((text) => text.locale)).toEqual(['de']);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('keeps what is written when DeepL fails or is not configured', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response('{}', { status: 456 }));
    const broken = await textsToStore(input, { apiKey: 'key', fetchFn });
    const unconfigured = await textsToStore(input, null);

    expect(broken.failed).toBe(true);
    expect(unconfigured.failed).toBe(false);
    expect(broken.texts.map((text) => text.locale)).toEqual(['de', 'en']);
    expect(unconfigured.texts).toEqual(broken.texts);
  });
});

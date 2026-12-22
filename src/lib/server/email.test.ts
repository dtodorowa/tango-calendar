import { describe, expect, it, vi } from 'vitest';
import { sendEmail } from './email';

const message = { subject: 'Hi', text: 'Hello', html: '<p>Hello</p>' };

describe('sendEmail', () => {
  it('sends the token as a header and one recipient per message', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => new Response(null, { status: 202 }));
    const options = { token: 'lm_test', from: 'Calendar <hi@example.test>', fetchFn };

    expect(await sendEmail('a@example.test', message, options)).toBe(true);
    const init = fetchFn.mock.calls[0][1];
    expect(new Headers(init?.headers).get('x-lettermint-token')).toBe('lm_test');
    expect(JSON.parse(String(init?.body))).toEqual({
      from: options.from,
      to: ['a@example.test'],
      ...message
    });
  });

  it('reports a refusal or a network error as not sent', async () => {
    const options = { token: 't', from: 'f' };
    const refuse: typeof fetch = async () => new Response(null, { status: 422 });
    const drop: typeof fetch = async () => {
      throw new TypeError('offline');
    };
    expect(await sendEmail('a@example.test', message, { ...options, fetchFn: refuse })).toBe(false);
    expect(await sendEmail('a@example.test', message, { ...options, fetchFn: drop })).toBe(false);
  });
});

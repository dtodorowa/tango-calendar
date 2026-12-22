// Sends email through Lettermint (EU). The key and fetch come in as arguments, so this
// is testable without env or network.

export interface EmailMessage {
  subject: string;
  text: string;
  html: string;
}

export type EmailOptions = { token: string; from: string; fetchFn: typeof fetch };

const ENDPOINT = 'https://api.lettermint.co/v1/send';
const TIMEOUT_MS = 10_000;

/** True once Lettermint has accepted the message. */
export async function sendEmail(
  to: string,
  message: EmailMessage,
  { token, from, fetchFn }: EmailOptions
): Promise<boolean> {
  try {
    const response = await fetchFn(ENDPOINT, {
      method: 'POST',
      headers: { 'x-lettermint-token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], ...message }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    return response.ok;
  } catch {
    return false;
  }
}

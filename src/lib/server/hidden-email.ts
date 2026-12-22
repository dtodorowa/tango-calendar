import { hiddenEventEmail } from '$lib/i18n/hidden-email';
import { DEFAULT_LOCALE, isLocale } from '$lib/types';
import { sendEmail, type EmailOptions } from './email';
import { getEditableEvent } from './organizer';
import type { AppSupabaseClient } from './supabase';

/**
 * Emails every member of the organizer. True only if all of them went out. Members get
 * separate messages, so nobody sees another member's address.
 */
export async function emailHiddenEvent(
  client: AppSupabaseClient,
  event: { id: string; reason: string; url: string },
  options: EmailOptions
): Promise<boolean> {
  const [recipients, editable] = await Promise.all([
    client.rpc('hidden_event_recipients', { p_event_id: event.id }),
    getEditableEvent(client, event.id, { orgIds: [], isModerator: true })
  ]);
  if (recipients.error || !editable || recipients.data.length === 0) return false;

  const { title } = editable.entry.series;
  const sent = await Promise.all(
    recipients.data.map(({ email, locale: stored }) => {
      const locale = isLocale(stored) ? stored : DEFAULT_LOCALE;
      return sendEmail(
        email,
        hiddenEventEmail(locale, { ...event, title: title[locale] }),
        options
      );
    })
  );
  return sent.every(Boolean);
}

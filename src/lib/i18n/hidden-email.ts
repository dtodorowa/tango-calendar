// The email organizers get when a moderator hides their event. No em dashes.

import { SITE, SITE_CONTACT } from '$lib/site';
import type { Locale } from '$lib/types';

type HiddenEmailCopy = {
  subject: (title: string) => string;
  intro: (title: string) => string;
  reason: string;
  next: string;
  link: string;
};

const COPY: Record<Locale, HiddenEmailCopy> = {
  de: {
    subject: (title) => `Dein Event „${title}“ wurde ausgeblendet`,
    intro: (title) =>
      `Die Moderation hat dein Event „${title}“ ausgeblendet. Es steht nicht mehr im Kalender.`,
    reason: 'Grund',
    next: `Du kannst das Event weiter bearbeiten. Wenn es wieder in den Kalender soll, schreib an ${SITE_CONTACT.email}.`,
    link: 'Event öffnen'
  },
  en: {
    subject: (title) => `Your event “${title}” was hidden`,
    intro: (title) => `A moderator hid your event “${title}”. It is no longer in the calendar.`,
    reason: 'Reason',
    next: `You can still edit the event. To get it back in the calendar, write to ${SITE_CONTACT.email}.`,
    link: 'Open event'
  },
  fr: {
    subject: (title) => `Ton événement « ${title} » a été masqué`,
    intro: (title) =>
      `La modération a masqué ton événement « ${title} ». Il n’apparaît plus dans le calendrier.`,
    reason: 'Motif',
    next: `Tu peux toujours modifier l’événement. Pour qu’il revienne dans le calendrier, écris à ${SITE_CONTACT.email}.`,
    link: 'Ouvrir l’événement'
  }
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function hiddenEventEmail(
  locale: Locale,
  { title, reason, url }: { title: string; reason: string; url: string }
): { subject: string; text: string; html: string } {
  const copy = COPY[locale];
  const oneLineTitle = title.replace(/\s+/g, ' ').trim();
  const paragraphs = [copy.intro(oneLineTitle), `${copy.reason}: ${reason}`, copy.next];
  return {
    subject: copy.subject(oneLineTitle),
    text: [...paragraphs, `${copy.link}: ${url}`, SITE.fullName].join('\n\n'),
    html: [
      `<h2>${escapeHtml(SITE.fullName)}</h2>`,
      ...paragraphs.map((text) => `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`),
      `<p><a href="${escapeHtml(url)}">${escapeHtml(copy.link)}</a></p>`
    ].join('\n')
  };
}

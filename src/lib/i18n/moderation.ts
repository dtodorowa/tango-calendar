// Copy for moderation: hiding events, change history and notices. No em dashes in any string.

import type { HistoryAction, HistoryField, HistoryRole } from '$lib/event-history';
import type { Locale } from '$lib/types';

export interface ModerationMessages {
  title: string;
  intro: string;
  moderate: string;
  hiddenEvents: string;
  noHiddenEvents: string;
  publishedEvents: string;
  noPublishedEvents: string;
  hidden: string;
  hiddenTitle: string;
  reason: string;
  hiddenHelp: (email: string) => string;
  hide: string;
  hideTitle: string;
  hideHint: string;
  hideReason: string;
  hideReasonHint: string;
  hiddenDone: string;
  emailSent: string;
  emailFailed: string;
  editIntro: (organizer: string) => string;
  editNote: string;
  editNoteHint: string;
  photoHint: string;
  restore: string;
  restoreTitle: string;
  restoredDone: string;
  report: string;
  reportTitle: string;
  reportIntro: string;
  reportReason: string;
  reportSend: string;
  reportDone: string;
  reports: string;
  noReports: string;
  openReports: (count: number) => string;
  reportResolve: string;
  reportEventGone: string;
  notices: string;
  noticeHidden: (title: string) => string;
  noticeRestored: (title: string) => string;
  noticeUpdated: (title: string) => string;
  seeChanges: string;
  dismiss: string;
  history: string;
  historyHint: string;
  actions: Record<HistoryAction, string>;
  roles: Record<HistoryRole, string>;
  fields: Record<HistoryField, string>;
  before: string;
  after: string;
  empty: string;
}

const de: ModerationMessages = {
  title: 'Moderation',
  intro:
    'Hier kannst du Events aller Veranstalter korrigieren, ausblenden und wieder einblenden. Jede Änderung wird protokolliert, und die Veranstalter sehen sie.',
  moderate: 'Moderieren',
  hiddenEvents: 'Ausgeblendete Events',
  noHiddenEvents: 'Zurzeit ist kein Event ausgeblendet.',
  publishedEvents: 'Veröffentlichte Events',
  noPublishedEvents: 'Zurzeit ist kein Event veröffentlicht.',
  hidden: 'Ausgeblendet',
  hiddenTitle: 'Die Moderation hat dieses Event ausgeblendet. Es steht nicht im Kalender.',
  reason: 'Grund',
  hiddenHelp: (email) =>
    `Du kannst das Event weiter bearbeiten. Wenn es wieder in den Kalender soll, schreib an ${email}.`,
  hide: 'Event ausblenden',
  hideTitle: 'Aus dem Kalender ausblenden',
  hideHint: 'Das Event bleibt gespeichert und lässt sich jederzeit wieder einblenden.',
  hideReason: 'Grund',
  hideReasonHint: 'Der Veranstalter liest diesen Text.',
  hiddenDone: 'Das Event ist ausgeblendet.',
  emailSent: 'Der Veranstalter hat eine E-Mail bekommen.',
  emailFailed:
    'Die E-Mail an den Veranstalter konnte nicht gesendet werden. In seinem Bereich sieht er den Hinweis trotzdem.',
  editIntro: (organizer) =>
    `Du bearbeitest ein Event von ${organizer}. Der Veranstalter sieht jede Änderung.`,
  editNote: 'Nachricht an den Veranstalter (optional)',
  editNoteHint: 'Zum Beispiel, warum du etwas geändert hast.',
  photoHint: 'Du kannst das Foto entfernen, aber kein neues hochladen.',
  restore: 'Wieder einblenden',
  restoreTitle: 'Dieses Event ist ausgeblendet',
  restoredDone: 'Das Event ist nicht mehr ausgeblendet.',
  report: 'Event melden',
  reportTitle: 'Event melden',
  reportIntro:
    'Stimmt etwas nicht, zum Beispiel falsche Angaben oder Spam? Die Moderation liest deine Meldung. Wir speichern weder Namen noch E-Mail-Adresse und können deshalb nicht antworten.',
  reportReason: 'Was stimmt nicht?',
  reportSend: 'Meldung senden',
  reportDone: 'Danke, deine Meldung ist bei der Moderation angekommen.',
  reports: 'Offene Meldungen',
  noReports: 'Zurzeit gibt es keine offenen Meldungen.',
  openReports: (count) => (count === 1 ? '1 offene Meldung' : `${count} offene Meldungen`),
  reportResolve: 'Erledigt',
  reportEventGone: 'Dieses Event ist nicht mehr veröffentlicht.',
  notices: 'Von der Moderation',
  noticeHidden: (title) => `„${title}“ wurde ausgeblendet.`,
  noticeRestored: (title) => `„${title}“ wurde wieder eingeblendet.`,
  noticeUpdated: (title) => `„${title}“ wurde geändert.`,
  seeChanges: 'Änderungen ansehen',
  dismiss: 'Gelesen',
  history: 'Verlauf',
  historyHint: 'Die letzten Änderungen an diesem Event.',
  actions: {
    baseline: 'Beginn der Aufzeichnung',
    created: 'Angelegt',
    updated: 'Geändert',
    deleted: 'Gelöscht',
    hidden: 'Ausgeblendet',
    restored: 'Wieder eingeblendet'
  },
  roles: { organizer: 'Veranstalter', moderator: 'Moderation', system: 'System' },
  fields: {
    title: 'Titel',
    description: 'Beschreibung',
    note: 'Hinweis',
    start: 'Beginn',
    duration: 'Dauer',
    repeat: 'Wiederholung',
    venue: 'Ort',
    price: 'Eintritt',
    categories: 'Art',
    tags: 'Merkmale',
    status: 'Veröffentlichung',
    photo: 'Foto',
    dates: 'Abgesagte Termine',
    organizer: 'Veranstalter'
  },
  before: 'Vorher',
  after: 'Nachher',
  empty: 'leer'
};

const en: ModerationMessages = {
  title: 'Moderation',
  intro:
    'Correct or hide events from any organizer here, or show them again. Every change is recorded, and organizers can see it.',
  moderate: 'Moderate',
  hiddenEvents: 'Hidden events',
  noHiddenEvents: 'No event is hidden right now.',
  publishedEvents: 'Published events',
  noPublishedEvents: 'No event is published right now.',
  hidden: 'Hidden',
  hiddenTitle: 'A moderator hid this event. It is not in the calendar.',
  reason: 'Reason',
  hiddenHelp: (email) =>
    `You can still edit the event. To get it back in the calendar, write to ${email}.`,
  hide: 'Hide event',
  hideTitle: 'Hide from the calendar',
  hideHint: 'The event stays saved and can be shown again at any time.',
  hideReason: 'Reason',
  hideReasonHint: 'The organizer reads this text.',
  hiddenDone: 'The event is hidden.',
  emailSent: 'The organizer was emailed.',
  emailFailed:
    'The email to the organizer could not be sent. They still see the notice in their area.',
  editIntro: (organizer) =>
    `You are editing an event by ${organizer}. The organizer sees every change.`,
  editNote: 'Message to the organizer (optional)',
  editNoteHint: 'For example, why you changed something.',
  photoHint: 'You can remove the photo, but not upload a new one.',
  restore: 'Show again',
  restoreTitle: 'This event is hidden',
  restoredDone: 'The event is no longer hidden.',
  report: 'Report event',
  reportTitle: 'Report event',
  reportIntro:
    'Is something wrong, such as incorrect details or spam? The moderators read your report. We store no name or email address, so we cannot reply.',
  reportReason: 'What is wrong?',
  reportSend: 'Send report',
  reportDone: 'Thank you, the moderators have your report.',
  reports: 'Open reports',
  noReports: 'There are no open reports right now.',
  openReports: (count) => (count === 1 ? '1 open report' : `${count} open reports`),
  reportResolve: 'Done',
  reportEventGone: 'This event is no longer published.',
  notices: 'From the moderators',
  noticeHidden: (title) => `“${title}” was hidden.`,
  noticeRestored: (title) => `“${title}” is no longer hidden.`,
  noticeUpdated: (title) => `“${title}” was changed.`,
  seeChanges: 'See changes',
  dismiss: 'Got it',
  history: 'History',
  historyHint: 'The latest changes to this event.',
  actions: {
    baseline: 'Start of the history',
    created: 'Created',
    updated: 'Changed',
    deleted: 'Deleted',
    hidden: 'Hidden',
    restored: 'Shown again'
  },
  roles: { organizer: 'Organizer', moderator: 'Moderator', system: 'System' },
  fields: {
    title: 'Title',
    description: 'Description',
    note: 'Note',
    start: 'Start',
    duration: 'Duration',
    repeat: 'Repeat',
    venue: 'Venue',
    price: 'Entry',
    categories: 'Type',
    tags: 'Features',
    status: 'Publishing',
    photo: 'Photo',
    dates: 'Cancelled dates',
    organizer: 'Organizer'
  },
  before: 'Before',
  after: 'After',
  empty: 'empty'
};

const fr: ModerationMessages = {
  title: 'Modération',
  intro:
    'Ici, tu peux corriger, masquer et réafficher les événements de tous les organisateurs. Chaque modification est enregistrée et visible par les organisateurs.',
  moderate: 'Modérer',
  hiddenEvents: 'Événements masqués',
  noHiddenEvents: 'Aucun événement n’est masqué pour le moment.',
  publishedEvents: 'Événements publiés',
  noPublishedEvents: 'Aucun événement n’est publié pour le moment.',
  hidden: 'Masqué',
  hiddenTitle: 'La modération a masqué cet événement. Il n’apparaît pas dans le calendrier.',
  reason: 'Motif',
  hiddenHelp: (email) =>
    `Tu peux toujours modifier l’événement. Pour qu’il revienne dans le calendrier, écris à ${email}.`,
  hide: 'Masquer l’événement',
  hideTitle: 'Masquer du calendrier',
  hideHint: 'L’événement reste enregistré et peut être réaffiché à tout moment.',
  hideReason: 'Motif',
  hideReasonHint: 'L’organisateur lira ce texte.',
  hiddenDone: 'L’événement est masqué.',
  emailSent: 'L’organisateur a reçu un e-mail.',
  emailFailed:
    'L’e-mail à l’organisateur n’a pas pu être envoyé. Il verra quand même l’avis dans son espace.',
  editIntro: (organizer) =>
    `Tu modifies un événement de ${organizer}. L’organisateur voit chaque modification.`,
  editNote: 'Message à l’organisateur (facultatif)',
  editNoteHint: 'Par exemple, pourquoi tu as modifié quelque chose.',
  photoHint: 'Tu peux retirer la photo, mais pas en ajouter une nouvelle.',
  restore: 'Réafficher',
  restoreTitle: 'Cet événement est masqué',
  restoredDone: 'L’événement n’est plus masqué.',
  report: 'Signaler l’événement',
  reportTitle: 'Signaler l’événement',
  reportIntro:
    'Quelque chose ne va pas, par exemple des informations fausses ou du spam ? La modération lit ton signalement. Nous n’enregistrons ni nom ni adresse e-mail et ne pouvons donc pas répondre.',
  reportReason: 'Qu’est-ce qui ne va pas ?',
  reportSend: 'Envoyer',
  reportDone: 'Merci, la modération a bien reçu ton signalement.',
  reports: 'Signalements ouverts',
  noReports: 'Aucun signalement ouvert pour le moment.',
  openReports: (count) => (count === 1 ? '1 signalement ouvert' : `${count} signalements ouverts`),
  reportResolve: 'Traité',
  reportEventGone: 'Cet événement n’est plus publié.',
  notices: 'De la modération',
  noticeHidden: (title) => `« ${title} » a été masqué.`,
  noticeRestored: (title) => `« ${title} » n’est plus masqué.`,
  noticeUpdated: (title) => `« ${title} » a été modifié.`,
  seeChanges: 'Voir les modifications',
  dismiss: 'Compris',
  history: 'Historique',
  historyHint: 'Les dernières modifications de cet événement.',
  actions: {
    baseline: 'Début de l’historique',
    created: 'Créé',
    updated: 'Modifié',
    deleted: 'Supprimé',
    hidden: 'Masqué',
    restored: 'Réaffiché'
  },
  roles: { organizer: 'Organisateur', moderator: 'Modération', system: 'Système' },
  fields: {
    title: 'Titre',
    description: 'Description',
    note: 'Note',
    start: 'Début',
    duration: 'Durée',
    repeat: 'Répétition',
    venue: 'Lieu',
    price: 'Entrée',
    categories: 'Type',
    tags: 'Particularités',
    status: 'Publication',
    photo: 'Photo',
    dates: 'Dates annulées',
    organizer: 'Organisateur'
  },
  before: 'Avant',
  after: 'Après',
  empty: 'vide'
};

export const moderationMessages: Record<Locale, ModerationMessages> = { de, en, fr };

// Turns stored event snapshots (supabase/migrations/0010_moderation.sql) into a list
// of what changed. Pure: no I/O.

import { z } from 'zod';
import { LOCALES, type Locale } from './types';

export const HISTORY_ACTIONS = [
  'baseline',
  'created',
  'updated',
  'deleted',
  'hidden',
  'restored'
] as const;
export type HistoryAction = (typeof HISTORY_ACTIONS)[number];

export const HISTORY_ROLES = ['organizer', 'moderator', 'system'] as const;
export type HistoryRole = (typeof HISTORY_ROLES)[number];

export type HistoryField =
  | 'title'
  | 'description'
  | 'note'
  | 'start'
  | 'duration'
  | 'repeat'
  | 'venue'
  | 'price'
  | 'categories'
  | 'tags'
  | 'status'
  | 'photo'
  | 'dates'
  | 'organizer';

export interface FieldChange {
  field: HistoryField;
  /** Set for translatable texts. */
  locale?: Locale;
  /** Present when both sides read well as plain text. */
  values?: { before: string; after: string };
}

const text = z.object({ title: z.string(), description: z.string(), note: z.string() });

const snapshotSchema = z.object({
  org_id: z.string(),
  categories: z.array(z.string()),
  tags: z.array(z.string()),
  status: z.string(),
  rrule: z.string(),
  dtstart_local: z.string(),
  duration_minutes: z.number(),
  price_kind: z.string(),
  price_amount: z.number().nullable(),
  source_lang: z.enum(LOCALES),
  hero_photo: z.string().nullable(),
  venue: z.object({ name: z.string(), address: z.string() }).nullable(),
  translations: z.partialRecord(z.enum(LOCALES), text),
  overrides: z.record(z.string(), z.unknown())
});
export type EventSnapshot = z.output<typeof snapshotSchema>;

export function parseSnapshot(raw: unknown): EventSnapshot | null {
  const parsed = snapshotSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** The title in the reader's language, or as the organizer wrote it. */
export function snapshotTitle(snapshot: EventSnapshot, locale: Locale): string {
  const { translations, source_lang } = snapshot;
  return translations[locale]?.title || translations[source_lang]?.title || '';
}

const TEXT_FIELDS = ['title', 'description', 'note'] as const;

/** Each remaining field with how to compare it and, if readable, how to show it. */
const OTHER_FIELDS: {
  field: HistoryField;
  read: (snapshot: EventSnapshot) => unknown;
  isReadable?: boolean;
}[] = [
  { field: 'start', read: (s) => s.dtstart_local.replace('T', ' ').slice(0, 16), isReadable: true },
  { field: 'duration', read: (s) => `${s.duration_minutes} min`, isReadable: true },
  { field: 'repeat', read: (s) => s.rrule },
  {
    field: 'venue',
    read: (s) => (s.venue ? `${s.venue.name}, ${s.venue.address}` : ''),
    isReadable: true
  },
  { field: 'price', read: (s) => [s.price_kind, s.price_amount] },
  { field: 'categories', read: (s) => s.categories },
  { field: 'tags', read: (s) => s.tags },
  { field: 'status', read: (s) => s.status },
  { field: 'photo', read: (s) => s.hero_photo },
  { field: 'dates', read: (s) => Object.entries(s.overrides).sort() },
  { field: 'organizer', read: (s) => s.org_id }
];

export function describeChanges(before: EventSnapshot, after: EventSnapshot): FieldChange[] {
  const changes: FieldChange[] = [];

  for (const field of TEXT_FIELDS) {
    for (const locale of LOCALES) {
      const values = {
        before: before.translations[locale]?.[field] ?? '',
        after: after.translations[locale]?.[field] ?? ''
      };
      if (values.before !== values.after) changes.push({ field, locale, values });
    }
  }

  for (const { field, read, isReadable } of OTHER_FIELDS) {
    const from = read(before);
    const to = read(after);
    if (JSON.stringify(from) === JSON.stringify(to)) continue;
    changes.push({
      field,
      ...(isReadable && { values: { before: String(from), after: String(to) } })
    });
  }
  return changes;
}

import { describe, expect, it } from 'vitest';
import { describeChanges, parseSnapshot, snapshotTitle, type EventSnapshot } from './event-history';

const base: EventSnapshot = {
  org_id: 'org-1',
  categories: ['milonga'],
  tags: [],
  status: 'published',
  rrule: 'FREQ=WEEKLY',
  dtstart_local: '2026-10-10T20:30:00',
  duration_minutes: 180,
  price_kind: 'fixed',
  price_amount: 8,
  source_lang: 'de',
  hero_photo: null,
  venue: { name: 'Saal', address: 'Hauptstraße 1, Saarbrücken' },
  translations: { de: { title: 'Milonga', description: '', note: '' } },
  overrides: {}
};

describe('describeChanges', () => {
  it('finds nothing in identical snapshots', () => {
    expect(describeChanges(base, structuredClone(base))).toEqual([]);
  });

  it('shows old and new text per language, including added languages', () => {
    const after: EventSnapshot = {
      ...base,
      translations: {
        de: { title: 'Große Milonga', description: '', note: '' },
        fr: { title: 'Milonga', description: '', note: '' }
      }
    };
    expect(describeChanges(base, after)).toEqual([
      { field: 'title', locale: 'de', values: { before: 'Milonga', after: 'Große Milonga' } },
      { field: 'title', locale: 'fr', values: { before: '', after: 'Milonga' } }
    ]);
  });

  it('shows the start as a readable wall time', () => {
    expect(describeChanges(base, { ...base, dtstart_local: '2026-10-11T19:00:00' })).toEqual([
      { field: 'start', values: { before: '2026-10-10 20:30', after: '2026-10-11 19:00' } }
    ]);
  });

  it('names fields whose stored value is not readable', () => {
    const after = {
      ...base,
      rrule: 'FREQ=MONTHLY',
      price_amount: 10,
      overrides: { '2026-10-17': { status: 'cancelled' } }
    };
    expect(describeChanges(base, after).map((change) => change.field)).toEqual([
      'repeat',
      'price',
      'dates'
    ]);
  });
});

describe('snapshotTitle', () => {
  it('falls back to the source language', () => {
    expect(snapshotTitle(base, 'fr')).toBe('Milonga');
  });
});

describe('parseSnapshot', () => {
  it('ignores extra columns and rejects unknown shapes', () => {
    expect(parseSnapshot({ ...base, hidden_at: null })).toEqual(base);
    expect(parseSnapshot(null)).toBeNull();
  });
});

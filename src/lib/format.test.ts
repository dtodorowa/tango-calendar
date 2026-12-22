import { describe, it, expect } from 'vitest';
import { formatPrice, formatShortDate, formatTime, weekdayHeaders } from './format';
import { messages } from './i18n/messages';

describe('weekdayHeaders', () => {
  it('lists seven Monday-first names', () => {
    expect(weekdayHeaders('en')).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });
});

describe('English dates and times', () => {
  it('uses 24-hour times and puts the day first', () => {
    expect(formatTime('2026-12-22T18:30:00.000Z', 'en')).toBe('19:30');
    expect(formatShortDate('2026-10-10', 'en')).toMatch(/^Sat,? 10 Oct$/);
  });
});

describe('formatPrice', () => {
  it('labels free and donation, formats euros', () => {
    expect(formatPrice({ kind: 'free', amount: null }, 'de', messages.de)).toBe('Frei');
    expect(formatPrice({ kind: 'donation', amount: null }, 'fr', messages.fr)).toBe('Au chapeau');
    expect(formatPrice({ kind: 'fixed', amount: 8 }, 'en', messages.en)).toBe('€8');
  });
});

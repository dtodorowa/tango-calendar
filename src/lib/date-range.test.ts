import { describe, it, expect } from 'vitest';
import { dateRangeBounds, parseDateRange } from './date-range';

describe('parseDateRange', () => {
  it('accepts known ranges only', () => {
    expect(parseDateRange('weekend')).toBe('weekend');
    expect(parseDateRange('year')).toBeNull();
    expect(parseDateRange(null)).toBeNull();
  });
});

describe('dateRangeBounds', () => {
  it('covers one day and seven days, across a year end', () => {
    expect(dateRangeBounds('today', '2026-12-29')).toEqual({
      startKey: '2026-12-29',
      endKey: '2026-12-29'
    });
    expect(dateRangeBounds('week', '2026-12-29')).toEqual({
      startKey: '2026-12-29',
      endKey: '2027-01-04'
    });
  });

  it('starts the weekend on Friday, or today once it has begun', () => {
    const tuesday = dateRangeBounds('weekend', '2026-12-22');
    expect(tuesday).toEqual({ startKey: '2026-12-25', endKey: '2026-12-27' });
    const sunday = dateRangeBounds('weekend', '2026-12-27');
    expect(sunday).toEqual({ startKey: '2026-12-27', endKey: '2026-12-27' });
  });
});

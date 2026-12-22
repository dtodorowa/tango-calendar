// The list's quick date shortcuts. They start today and may run into the next month.

import { addDays, weekdayIndex } from './time';

export const DATE_RANGES = ['today', 'weekend', 'week'] as const;
export type DateRange = (typeof DATE_RANGES)[number];

const FRIDAY = 4;
const SUNDAY = 6;

export function parseDateRange(value: string | null): DateRange | null {
  return DATE_RANGES.find((option) => option === value) ?? null;
}

/** Inclusive date keys. The weekend is Friday to Sunday, minus the days already gone. */
export function dateRangeBounds(
  range: DateRange,
  todayKey: string
): { startKey: string; endKey: string } {
  if (range === 'today') return { startKey: todayKey, endKey: todayKey };
  if (range === 'week') return { startKey: todayKey, endKey: addDays(todayKey, 6) };

  const weekday = weekdayIndex(todayKey);
  return {
    startKey: addDays(todayKey, Math.max(FRIDAY - weekday, 0)),
    endKey: addDays(todayKey, SUNDAY - weekday)
  };
}

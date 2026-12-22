import type { PageServerLoad } from './$types';
import { EMPTY_FILTERS, applyFilters, citiesOf, parseQuery } from '$lib/filters';
import { eventSource, expandAll } from '$lib/server/data';
import {
  addDays,
  formatYearMonth,
  localDateKey,
  monthGridBounds,
  parseYearMonth,
  yearMonthOfKey
} from '$lib/time';

const SEARCH_DAYS = 182;
const LONGEST_RANGE_DAYS = 6;

function later(a: string, b: string): string {
  return a > b ? a : b;
}

// The public calendar: the SEO home. Only `month` and the search text drive this
// load; the other filters and the view are applied client-side from the URL.
export const load: PageServerLoad = async ({ url, locals, depends }) => {
  depends('app:occurrences');

  const todayKey = localDateKey(new Date());
  const currentMonth = yearMonthOfKey(todayKey);
  const month = parseYearMonth(url.searchParams.get('month')) ?? currentMonth;
  const isCurrentMonth = formatYearMonth(month) === formatYearMonth(currentMonth);
  const query = parseQuery(url.searchParams).trim();
  const source = eventSource(locals);

  const [series, organizers] = await Promise.all([
    source.listPublishedSeries(),
    source.listOrganizations()
  ]);

  // "Next 7 days" can run past the last week the month grid shows.
  const grid = monthGridBounds(month);
  const endKey = isCurrentMonth
    ? later(grid.endKey, addDays(todayKey, LONGEST_RANGE_DAYS))
    : grid.endKey;
  const occurrences = expandAll(series, { startKey: grid.startKey, endKey });

  const searchEndKey = later(addDays(todayKey, SEARCH_DAYS), grid.endKey);
  const upcoming = expandAll(series, { startKey: todayKey, endKey: searchEndKey });

  return {
    todayKey,
    month: formatYearMonth(month),
    currentMonth: formatYearMonth(currentMonth),
    occurrences,
    organizers,
    cities: citiesOf([...occurrences, ...upcoming]),
    search: query
      ? {
          endKey: searchEndKey,
          occurrences: applyFilters(upcoming, { ...EMPTY_FILTERS, query }, locals.locale)
        }
      : null
  };
};

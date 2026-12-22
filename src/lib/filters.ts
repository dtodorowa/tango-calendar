// Pure filter model for the public calendar. Filters live in the URL so every
// view is shareable and server-renders correctly; this module parses them from
// URLSearchParams, writes them back, and applies them to occurrences.

import { messages } from './i18n/messages';
import { isOrganizerSlug } from './slug';
import { CATEGORIES, TAGS, type Category, type Locale, type Occurrence, type Tag } from './types';

/** Price limits offered as filters. 0 means free or donation. */
export const PRICE_LIMITS = [0, 10, 15] as const;

/** Links shared from the old price slider used this value for "no upper limit". */
const UNLIMITED_PRICE = 20;

const MAX_QUERY_LENGTH = 100;
const MAX_CITIES = 20;

export interface Filters {
  query: string;
  categories: Category[];
  organizer: string | null;
  cities: string[];
  /** Highest price in euros, or null for any price. */
  priceMax: number | null;
  tags: Tag[];
}

export const EMPTY_FILTERS: Filters = {
  query: '',
  categories: [],
  organizer: null,
  cities: [],
  priceMax: null,
  tags: []
};

const FILTER_KEYS = ['q', 'cat', 'org', 'city', 'price', 'tags'] as const;

function parseList<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  const values = raw.split(',').filter((value): value is T => allowed.includes(value as T));
  return [...new Set(values)];
}

function parsePriceMax(raw: string | null): number | null {
  const match = raw ? /^\d{1,3}-(\d{1,3})$/.exec(raw) : null;
  if (!match) return null;
  const max = Number(match[1]);
  return max < UNLIMITED_PRICE ? max : null;
}

export function parseQuery(params: URLSearchParams): string {
  return (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH);
}

export function parseFilters(params: URLSearchParams): Filters {
  const organizer = params.get('org');
  return {
    query: parseQuery(params),
    categories: parseList(params.get('cat'), CATEGORIES),
    organizer: organizer && isOrganizerSlug(organizer) ? organizer : null,
    cities: [...new Set(params.getAll('city'))].filter(Boolean).slice(0, MAX_CITIES),
    priceMax: parsePriceMax(params.get('price')),
    tags: parseList(params.get('tags'), TAGS)
  };
}

/** Returns a copy of `base` with filter params replaced by `filters` (defaults omitted). */
export function writeFilters(base: URLSearchParams, filters: Filters): URLSearchParams {
  const params = new URLSearchParams(base);
  for (const key of FILTER_KEYS) params.delete(key);

  const query = filters.query.trim();
  if (query) params.set('q', query);
  if (filters.categories.length) params.set('cat', filters.categories.join(','));
  if (filters.organizer) params.set('org', filters.organizer);
  for (const city of filters.cities) params.append('city', city);
  if (filters.priceMax !== null) params.set('price', `0-${filters.priceMax}`);
  if (filters.tags.length) params.set('tags', filters.tags.join(','));
  return params;
}

export function activeFilterCount(filters: Filters): number {
  let count = filters.categories.length + filters.cities.length + filters.tags.length;
  if (filters.organizer) count += 1;
  if (filters.priceMax !== null) count += 1;
  return count;
}

/** Case- and accent-insensitive form for search ("Práctica" matches "practica"). */
export function normalizeForSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function effectivePrice(occurrence: Occurrence): number {
  return occurrence.price.kind === 'fixed' ? (occurrence.price.amount ?? 0) : 0;
}

export function matchesFilters(occurrence: Occurrence, filters: Filters, locale: Locale): boolean {
  if (
    filters.categories.length &&
    !occurrence.categories.some((category) => filters.categories.includes(category))
  ) {
    return false;
  }
  if (filters.tags.length && !filters.tags.every((tag) => occurrence.tags.includes(tag))) {
    return false;
  }
  if (filters.organizer && occurrence.org.slug !== filters.organizer) return false;

  if (filters.cities.length && !filters.cities.includes(occurrence.venue.city)) return false;
  if (filters.priceMax !== null && effectivePrice(occurrence) > filters.priceMax) return false;

  const query = normalizeForSearch(filters.query.trim());
  if (!query) return true;
  const labels = messages[locale];
  const haystack = normalizeForSearch(
    [
      occurrence.title[locale],
      occurrence.venue.name,
      occurrence.venue.city,
      occurrence.venue.address,
      occurrence.org.name,
      ...occurrence.categories.map((category) => labels.categories[category]),
      ...occurrence.tags.map((tag) => labels.tags[tag])
    ].join(' ')
  );
  return query.split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(
  occurrences: Occurrence[],
  filters: Filters,
  locale: Locale
): Occurrence[] {
  return occurrences.filter((occurrence) => matchesFilters(occurrence, filters, locale));
}

/** Distinct venue cities, alphabetical. */
export function citiesOf(occurrences: Occurrence[]): string[] {
  const cities = new Set(occurrences.map((occurrence) => occurrence.venue.city).filter(Boolean));
  return [...cities].sort((a, b) => a.localeCompare(b));
}

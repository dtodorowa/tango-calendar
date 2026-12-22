<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { EMPTY_FILTERS, activeFilterCount, type Filters } from '$lib/filters';
  import { formatFullDate } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import type { Organization } from '$lib/types';

  type Props = {
    count: number;
    filters: Filters;
    organizers: Organization[];
    /** Last date key a search covers, when the results reach past the month. */
    searchedUntil: string | null;
    onChange: (next: Filters) => void;
  };
  let { count, filters, organizers, searchedUntil, onChange }: Props = $props();

  const i18n = getI18n();

  type ActiveFilter = { key: string; label: string; without: Filters };

  const active = $derived.by<ActiveFilter[]>(() => {
    const list: ActiveFilter[] = [
      ...filters.categories.map((category) => ({
        key: `category-${category}`,
        label: i18n.t.categories[category],
        without: { ...filters, categories: filters.categories.filter((c) => c !== category) }
      })),
      ...filters.cities.map((city) => ({
        key: `city-${city}`,
        label: city,
        without: { ...filters, cities: filters.cities.filter((c) => c !== city) }
      })),
      ...filters.tags.map((tag) => ({
        key: `tag-${tag}`,
        label: i18n.t.tags[tag],
        without: { ...filters, tags: filters.tags.filter((t) => t !== tag) }
      }))
    ];
    if (filters.organizer) {
      const organizer = organizers.find((o) => o.slug === filters.organizer);
      list.push({
        key: 'organizer',
        label: organizer?.name ?? filters.organizer,
        without: { ...filters, organizer: null }
      });
    }
    if (filters.priceMax !== null) {
      list.push({
        key: 'price',
        label: i18n.t.priceUpTo(filters.priceMax),
        without: { ...filters, priceMax: null }
      });
    }
    return list;
  });
</script>

<div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
  <p aria-live="polite">
    <span class="font-semibold">{i18n.t.eventCount(count)}</span>
    {#if searchedUntil}
      <span class="text-muted-foreground">
        {i18n.t.searchedUntil(formatFullDate(searchedUntil, i18n.locale))}
      </span>
    {/if}
  </p>

  {#if activeFilterCount(filters) > 0}
    <ul class="flex flex-wrap gap-2">
      {#each active as filter (filter.key)}
        <li>
          <button
            type="button"
            class="chip"
            aria-label={i18n.t.removeFilter(filter.label)}
            onclick={() => onChange(filter.without)}
          >
            {filter.label}
            <X size={14} class="text-muted-foreground" />
          </button>
        </li>
      {/each}
    </ul>
    <button
      type="button"
      class="min-h-8 font-medium text-primary hover:underline"
      onclick={() => onChange({ ...EMPTY_FILTERS, query: filters.query })}
    >
      {i18n.t.resetFilters}
    </button>
  {/if}
</div>

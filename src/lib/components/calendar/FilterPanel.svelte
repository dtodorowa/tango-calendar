<script lang="ts">
  import MapPin from '@lucide/svelte/icons/map-pin';
  import Users from '@lucide/svelte/icons/users';
  import { Checkbox } from '$lib/components/ui/checkbox';
  import { Label } from '$lib/components/ui/label';
  import * as Select from '$lib/components/ui/select';
  import { EMPTY_FILTERS, PRICE_LIMITS, activeFilterCount, type Filters } from '$lib/filters';
  import { getI18n } from '$lib/i18n/context';
  import { CATEGORIES, TAGS, type Category, type Organization, type Tag } from '$lib/types';
  import { cn } from '$lib/utils';

  type Props = {
    filters: Filters;
    organizers: Organization[];
    cities: string[];
    onChange: (next: Filters) => void;
    /** Distinguishes ids when the panel renders twice (sidebar + drawer). */
    idPrefix: string;
    class?: string;
  };
  let { filters, organizers, cities, onChange, idPrefix, class: className }: Props = $props();

  const i18n = getI18n();
  const ALL = 'all';

  const selectedOrganizer = $derived(organizers.find((o) => o.slug === filters.organizer));

  function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
  }

  function toggleCategory(category: Category) {
    onChange({ ...filters, categories: toggle(filters.categories, category) });
  }

  function toggleTag(tag: Tag) {
    onChange({ ...filters, tags: toggle(filters.tags, tag) });
  }
</script>

<div class={cn('flex flex-col gap-6', className)}>
  <fieldset class="flex flex-col gap-2.5">
    <legend class="mb-2.5 text-sm font-medium">{i18n.t.whatToDo}</legend>
    <div class="flex flex-wrap gap-2">
      {#each CATEGORIES as category (category)}
        <button
          type="button"
          class="chip"
          aria-pressed={filters.categories.includes(category)}
          onclick={() => toggleCategory(category)}
        >
          {i18n.t.categories[category]}
        </button>
      {/each}
    </div>
  </fieldset>

  <div class="flex flex-col gap-2.5">
    <Label for="{idPrefix}-city">{i18n.t.where}</Label>
    <Select.Root
      type="multiple"
      value={filters.cities}
      onValueChange={(value) => onChange({ ...filters, cities: value })}
    >
      <Select.Trigger id="{idPrefix}-city" class="h-10 w-full bg-card">
        <span class="flex min-w-0 items-center gap-2">
          <MapPin size={15} class="shrink-0 text-muted-foreground" />
          <span class="truncate">{filters.cities.join(', ') || i18n.t.allCities}</span>
        </span>
      </Select.Trigger>
      <Select.Content>
        {#each cities as city (city)}
          <Select.Item value={city} label={city} />
        {/each}
      </Select.Content>
    </Select.Root>
  </div>

  <div class="flex flex-col gap-2.5">
    <Label for="{idPrefix}-organizer">{i18n.t.organizers}</Label>
    <Select.Root
      type="single"
      value={filters.organizer ?? ALL}
      onValueChange={(value) => onChange({ ...filters, organizer: value === ALL ? null : value })}
    >
      <Select.Trigger id="{idPrefix}-organizer" class="h-10 w-full bg-card">
        <span class="flex items-center gap-2 truncate">
          <Users size={15} class="shrink-0 text-muted-foreground" />
          {selectedOrganizer?.name ?? i18n.t.allOrganizers}
        </span>
      </Select.Trigger>
      <Select.Content>
        <Select.Item value={ALL} label={i18n.t.allOrganizers} />
        {#each organizers as organizer (organizer.slug)}
          <Select.Item value={organizer.slug} label={organizer.name} />
        {/each}
      </Select.Content>
    </Select.Root>
  </div>

  <fieldset>
    <legend class="mb-2.5 text-sm font-medium">{i18n.t.price}</legend>
    <div class="flex flex-wrap gap-2">
      {#each PRICE_LIMITS as limit (limit)}
        {@const isSelected = filters.priceMax === limit}
        <button
          type="button"
          class="chip"
          aria-pressed={isSelected}
          onclick={() => onChange({ ...filters, priceMax: isSelected ? null : limit })}
        >
          {i18n.t.priceUpTo(limit)}
        </button>
      {/each}
    </div>
  </fieldset>

  <div role="group" aria-labelledby="{idPrefix}-tags" class="flex flex-col gap-2.5 border-t pt-5">
    <span id="{idPrefix}-tags" class="mb-0.5 text-sm font-medium">{i18n.t.moreFilters}</span>
    {#each TAGS as tag (tag)}
      <div class="flex items-center gap-2.5">
        <Checkbox
          id="{idPrefix}-tag-{tag}"
          checked={filters.tags.includes(tag)}
          onCheckedChange={() => toggleTag(tag)}
        />
        <Label for="{idPrefix}-tag-{tag}" class="font-normal">{i18n.t.tags[tag]}</Label>
      </div>
    {/each}
  </div>

  {#if activeFilterCount(filters) > 0}
    <button
      type="button"
      class="self-start text-sm font-medium text-primary hover:underline lg:hidden"
      onclick={() => onChange({ ...EMPTY_FILTERS, query: filters.query })}
    >
      {i18n.t.resetFilters}
    </button>
  {/if}
</div>

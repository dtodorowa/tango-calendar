<script lang="ts">
  import { formatTime } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import type { Occurrence } from '$lib/types';
  import CategoryBadges from './CategoryBadges.svelte';
  import EventThumb from './EventThumb.svelte';
  import PriceTag from './PriceTag.svelte';
  import { eventHref, organizerHref } from './links';

  type Props = {
    occurrence: Occurrence;
    /** Off on an organizer's own page, where every row has the same organizer. */
    showOrganizer?: boolean;
  };
  let { occurrence, showOrganizer = true }: Props = $props();

  const i18n = getI18n();
  const locale = $derived(i18n.locale);
  const org = $derived(occurrence.org);
</script>

<!-- The date is not repeated here: rows always sit under a heading for their day. -->
<article
  class="surface group relative flex gap-3 p-3 transition-shadow hover:shadow-md md:grid md:grid-cols-[3.5rem_7rem_minmax(0,1fr)_auto] md:items-center md:gap-5 md:px-4"
>
  <p class="hidden flex-col tabular-nums md:flex">
    <span class="font-semibold">{formatTime(occurrence.start, locale)}</span>
    <span class="text-sm text-muted-foreground">– {formatTime(occurrence.end, locale)}</span>
  </p>

  <EventThumb
    categories={occurrence.categories}
    photo={occurrence.heroPhoto}
    iconSize={22}
    class={[
      'shrink-0 rounded-lg md:justify-self-center',
      occurrence.heroPhoto ? 'size-20 md:h-20 md:w-28' : 'size-12'
    ]}
  />

  <div class="flex min-w-0 flex-1 flex-col gap-1">
    <p class="text-sm text-muted-foreground tabular-nums md:hidden">
      <span class="font-semibold text-foreground">{formatTime(occurrence.start, locale)}</span>
      – {formatTime(occurrence.end, locale)}
    </p>
    <h3 class="font-display text-step1 leading-snug">
      <a
        href={eventHref(occurrence)}
        class="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none after:focus-visible:ring-3 after:focus-visible:ring-ring/50"
      >
        {occurrence.title[locale]}
      </a>
    </h3>
    <p class="flex gap-1 text-sm">
      <span class="truncate text-muted-foreground">{occurrence.venue.name}</span>
      <span class="text-muted-foreground" aria-hidden="true">·</span>
      <span class="shrink-0 font-semibold">{occurrence.venue.city}</span>
    </p>
    <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <PriceTag price={occurrence.price} size="sm" class="md:hidden" />
      <CategoryBadges categories={occurrence.categories} />
      {#if occurrence.note}
        <span class="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
          {occurrence.note[locale]}
        </span>
      {/if}
      {#if showOrganizer}
        <a
          href={organizerHref(org.slug)}
          class="relative z-10 max-w-full truncate py-1 text-sm text-muted-foreground hover:text-foreground hover:underline"
        >
          {i18n.t.byOrganizer(org.name)}
        </a>
      {/if}
    </div>
  </div>

  <PriceTag price={occurrence.price} class="hidden justify-self-end md:inline-flex" />
</article>

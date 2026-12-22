<script lang="ts">
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import { fade } from 'svelte/transition';
  import { Button } from '$lib/components/ui/button';
  import { formatLongDate } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import type { Occurrence } from '$lib/types';
  import DayStrip from './DayStrip.svelte';
  import EmptyState from './EmptyState.svelte';
  import EventRow from './EventRow.svelte';
  import { dayAnchorId, groupByDay } from './group';

  type Props = {
    occurrences: Occurrence[];
    /** Empty when the results span too many days for a strip (search). */
    stripDays: string[];
    todayKey: string;
    /** Date key of the picked day, or null for all days. */
    day: string | null;
    onSelectDay: (key: string | null) => void;
    /** Where the list continues, or null when it isn't showing a month. */
    nextMonth: { title: string; href: string } | null;
  };
  let { occurrences, stripDays, todayKey, day, onSelectDay, nextMonth }: Props = $props();

  const i18n = getI18n();
  const groups = $derived(groupByDay(occurrences));
  const visibleGroups = $derived(day ? [[day, groups.get(day) ?? []] as const] : [...groups]);
</script>

<div class="flex flex-col gap-4">
  {#if stripDays.length > 1}
    <DayStrip
      days={stripDays}
      daysWithEvents={new Set(groups.keys())}
      {todayKey}
      selected={day}
      onSelect={onSelectDay}
    />
  {/if}

  {#if occurrences.length === 0}
    <EmptyState />
  {:else}
    <div class="flex flex-col gap-5">
      {#each visibleGroups as [key, items] (key)}
        <section
          id={dayAnchorId(key)}
          class="flex scroll-mt-40 flex-col gap-2"
          in:fade={{ duration: 150 }}
        >
          <h2
            class="sticky top-16 z-20 -mx-4 bg-background/95 px-4 py-1.5 font-semibold backdrop-blur lg:-top-6 lg:-mx-8 lg:px-8"
          >
            <span class="inline-block first-letter:uppercase">
              {formatLongDate(key, i18n.locale)}
            </span>
          </h2>
          {#each items as occurrence (occurrence.eventId + occurrence.start)}
            <EventRow {occurrence} />
          {/each}
        </section>
      {/each}
    </div>
  {/if}

  {#if nextMonth}
    <Button variant="outline" href={nextMonth.href} class="h-11 w-full sm:w-auto sm:self-center">
      {i18n.t.seeMonth(nextMonth.title)}
      <ArrowRight />
    </Button>
  {/if}
</div>

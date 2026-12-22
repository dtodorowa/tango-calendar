<script lang="ts">
  import CategoryBadges from '$lib/components/calendar/CategoryBadges.svelte';
  import { getI18n } from '$lib/i18n/context';
  import type { EventSummary } from '$lib/types';
  import { describeRepeat } from './describe-repeat';

  type Props = {
    events: EventSummary[];
    showOrganizer: boolean;
  };
  let { events, showOrganizer }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);
  const statusLabels = $derived({
    published: d.events.published,
    draft: d.events.draft,
    hidden: i18n.m.hidden
  });
  const statusClasses = {
    published: 'bg-cat-workshop text-cat-workshop-strong',
    draft: 'bg-muted text-muted-foreground',
    hidden: 'bg-destructive/10 text-destructive'
  };
</script>

<ul class="flex flex-col gap-2">
  {#each events as event (event.id)}
    <li class="surface relative flex flex-col gap-1.5 p-4 hover:shadow-md">
      <div class="flex flex-wrap items-center gap-2">
        <CategoryBadges categories={event.categories} />
        <span class={['rounded-md px-1.5 py-0.5 text-xs font-medium', statusClasses[event.status]]}>
          {statusLabels[event.status]}
        </span>
      </div>
      <a
        href="/dashboard/events/{event.id}"
        class="font-display text-step1 leading-snug after:absolute after:inset-0 after:rounded-xl"
      >
        {event.title[i18n.locale]}
      </a>
      <p class="text-sm text-muted-foreground">
        {describeRepeat(event.rrule, event.firstDateKey, i18n.locale, d)} · {event.venue}
      </p>
      {#if showOrganizer}
        <p class="text-xs text-muted-foreground">{event.orgName}</p>
      {/if}
    </li>
  {/each}
</ul>

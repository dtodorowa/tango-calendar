<script lang="ts">
  import { enhance } from '$app/forms';
  import { Button } from '$lib/components/ui/button';
  import { formatDateTime } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import type { Localized } from '$lib/types';

  type Report = {
    id: number;
    eventId: string;
    /** Null once the organizer has set the event back to draft. */
    title: Localized | null;
    reason: string;
    createdAt: string;
  };
  type Props = { reports: Report[] };
  let { reports }: Props = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);
</script>

<ul class="flex flex-col gap-2">
  {#each reports as report (report.id)}
    <li class="surface flex flex-col gap-2 p-4 text-sm">
      {#if report.title}
        <a
          href="/dashboard/events/{report.eventId}"
          class="font-display text-step1 leading-snug hover:text-primary"
        >
          {report.title[i18n.locale]}
        </a>
      {:else}
        <p class="text-muted-foreground">{m.reportEventGone}</p>
      {/if}
      <p class="break-words whitespace-pre-line">{report.reason}</p>
      <div class="flex items-center justify-between gap-3">
        <time datetime={report.createdAt} class="text-xs text-muted-foreground">
          {formatDateTime(report.createdAt, i18n.locale)}
        </time>
        <form method="POST" action="?/resolveReport" use:enhance>
          <input type="hidden" name="reportId" value={report.id} />
          <Button type="submit" variant="outline" size="sm" class="bg-card">
            {m.reportResolve}
          </Button>
        </form>
      </div>
    </li>
  {/each}
</ul>

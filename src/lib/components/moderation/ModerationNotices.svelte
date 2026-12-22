<script lang="ts">
  import { enhance } from '$app/forms';
  import { Button } from '$lib/components/ui/button';
  import { snapshotTitle, type EventSnapshot, type HistoryAction } from '$lib/event-history';
  import { formatDateTime } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';

  type Notice = {
    id: number;
    eventId: string;
    action: HistoryAction;
    note: string | null;
    createdAt: string;
    snapshot: EventSnapshot;
  };
  type Props = { notices: Notice[] };
  let { notices }: Props = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);

  function headline(notice: Notice): string {
    const title = snapshotTitle(notice.snapshot, i18n.locale);
    if (notice.action === 'hidden') return m.noticeHidden(title);
    if (notice.action === 'restored') return m.noticeRestored(title);
    return m.noticeUpdated(title);
  }
</script>

{#if notices.length > 0}
  <section class="flex flex-col gap-3">
    <h2 class="font-display text-step1">{m.notices}</h2>
    <ul class="flex flex-col gap-2">
      {#each notices as notice (notice.id)}
        <li class="flex flex-col gap-2 rounded-xl bg-sand p-4 text-sm text-sand-foreground">
          <p class="font-medium">{headline(notice)}</p>
          {#if notice.note}
            <p class="break-words whitespace-pre-line">{notice.note}</p>
          {/if}
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <time datetime={notice.createdAt} class="text-xs">
              {formatDateTime(notice.createdAt, i18n.locale)}
            </time>
            <a href="/dashboard/events/{notice.eventId}#history" class="underline">
              {m.seeChanges}
            </a>
            <form method="POST" action="?/dismissNotice" use:enhance class="ml-auto">
              <input type="hidden" name="noticeId" value={notice.id} />
              <Button type="submit" variant="outline" size="sm" class="bg-card text-foreground">
                {m.dismiss}
              </Button>
            </form>
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/if}

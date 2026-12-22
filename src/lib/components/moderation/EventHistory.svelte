<script lang="ts">
  import type { FieldChange, HistoryAction, HistoryRole } from '$lib/event-history';
  import { formatDateTime } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';

  type Entry = {
    id: number;
    action: HistoryAction;
    role: HistoryRole;
    note: string | null;
    createdAt: string;
    changes: FieldChange[];
  };
  type Props = { entries: Entry[] };
  let { entries }: Props = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);

  function fieldLabel({ field, locale }: FieldChange): string {
    return locale ? `${m.fields[field]} (${locale.toUpperCase()})` : m.fields[field];
  }
</script>

<section id="history" class="surface flex scroll-mt-20 flex-col gap-3 p-5">
  <div class="flex flex-col gap-1">
    <h2 class="font-display text-step1">{m.history}</h2>
    <p class="text-sm text-muted-foreground">{m.historyHint}</p>
  </div>
  <ol class="flex flex-col divide-y">
    {#each entries as entry (entry.id)}
      <li class="flex flex-col gap-1.5 py-3 text-sm">
        <p>
          <span class="font-medium">{m.actions[entry.action]}</span>
          <span class="text-muted-foreground">
            · {m.roles[entry.role]} ·
            <time datetime={entry.createdAt}>{formatDateTime(entry.createdAt, i18n.locale)}</time>
          </span>
        </p>
        {#if entry.note}
          <p class="break-words whitespace-pre-line">{entry.note}</p>
        {/if}
        {#each entry.changes as change (fieldLabel(change))}
          {#if change.values}
            <details>
              <summary class="cursor-pointer text-muted-foreground">{fieldLabel(change)}</summary>
              <dl class="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 pl-4">
                <dt class="text-muted-foreground">{m.before}</dt>
                <dd class="break-words whitespace-pre-line">{change.values.before || m.empty}</dd>
                <dt class="text-muted-foreground">{m.after}</dt>
                <dd class="break-words whitespace-pre-line">{change.values.after || m.empty}</dd>
              </dl>
            </details>
          {:else}
            <p class="text-muted-foreground">{fieldLabel(change)}</p>
          {/if}
        {/each}
      </li>
    {/each}
  </ol>
</section>

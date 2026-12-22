<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { Button } from '$lib/components/ui/button';
  import * as Popover from '$lib/components/ui/popover';
  import { formatMonthShort, formatMonthTitle } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import { formatYearMonth, monthBounds, type YearMonth } from '$lib/time';
  import { cn } from '$lib/utils';

  type Props = {
    month: YearMonth;
    /** The first month offered; earlier ones are greyed out. */
    currentMonth: YearMonth;
    monthHref: (month: YearMonth) => string;
  };
  let { month, currentMonth, monthHref }: Props = $props();

  const YEARS_AHEAD = 2;

  const i18n = getI18n();
  const selectedKey = $derived(formatYearMonth(month));
  const currentKey = $derived(formatYearMonth(currentMonth));

  let open = $state(false);
  let year = $derived(month.year);

  const options = $derived(
    Array.from({ length: 12 }, (_, index) => {
      const yearMonth = { year, month: index + 1 };
      return { yearMonth, key: formatYearMonth(yearMonth) };
    })
  );

  function onOpenChange(isOpen: boolean) {
    if (isOpen) year = month.year;
  }
</script>

<Popover.Root bind:open {onOpenChange}>
  <Popover.Trigger
    class="group -ml-2 inline-flex items-center gap-1 rounded-xl py-1.5 pr-1 pl-2 capitalize transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-1.5 sm:pr-2 data-open:bg-muted"
  >
    {formatMonthTitle(month, i18n.locale)}
    <ChevronDown
      class="size-4 shrink-0 text-muted-foreground transition-transform group-data-open:rotate-180 md:size-5"
    />
  </Popover.Trigger>

  <Popover.Content align="start" aria-label={i18n.t.chooseMonth}>
    <div class="flex items-center justify-between">
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={i18n.t.previousYear}
        disabled={year <= currentMonth.year}
        onclick={() => (year -= 1)}
      >
        <ChevronLeft />
      </Button>
      <p class="font-semibold tabular-nums" aria-live="polite">{year}</p>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={i18n.t.nextYear}
        disabled={year >= currentMonth.year + YEARS_AHEAD}
        onclick={() => (year += 1)}
      >
        <ChevronRight />
      </Button>
    </div>

    <ul class="mt-2 grid grid-cols-3 gap-1">
      {#each options as { key, yearMonth } (key)}
        {@const isSelected = key === selectedKey}
        {@const isPast = key < currentKey}
        <li>
          <a
            href={isPast ? undefined : monthHref(yearMonth)}
            role={isPast ? 'link' : undefined}
            aria-disabled={isPast || undefined}
            aria-current={isSelected ? 'date' : undefined}
            aria-label={formatMonthTitle(yearMonth, i18n.locale)}
            data-sveltekit-noscroll
            onclick={isPast ? undefined : () => (open = false)}
            class={cn(
              'flex h-11 items-center justify-center rounded-full text-sm font-medium capitalize transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              isPast && 'text-muted-foreground opacity-50',
              !isPast && !isSelected && 'hover:bg-muted',
              key === currentKey && !isSelected && 'text-primary ring-1 ring-primary/40 ring-inset',
              isSelected && 'bg-primary text-primary-foreground opacity-100'
            )}
          >
            {formatMonthShort(monthBounds(yearMonth).firstKey, i18n.locale)}
          </a>
        </li>
      {/each}
    </ul>
  </Popover.Content>
</Popover.Root>

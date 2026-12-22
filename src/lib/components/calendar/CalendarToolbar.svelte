<script lang="ts" module>
  export const VIEWS = ['list', 'calendar', 'map'] as const;
  export type View = (typeof VIEWS)[number];
</script>

<script lang="ts">
  import CalendarDays from '@lucide/svelte/icons/calendar-days';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import List from '@lucide/svelte/icons/list';
  import MapIcon from '@lucide/svelte/icons/map';
  import { Button } from '$lib/components/ui/button';
  import { getI18n } from '$lib/i18n/context';
  import { formatYearMonth, shiftMonth, type YearMonth } from '$lib/time';
  import { cn } from '$lib/utils';
  import MonthPicker from './MonthPicker.svelte';

  type Props = {
    month: YearMonth;
    currentMonth: YearMonth;
    view: View;
    monthHref: (month: YearMonth) => string;
    todayHref: string;
    viewHref: (view: View) => string;
  };
  let { month, currentMonth, view, monthHref, todayHref, viewHref }: Props = $props();

  const i18n = getI18n();
  const isCurrentMonth = $derived(formatYearMonth(month) === formatYearMonth(currentMonth));
  const VIEW_ICONS = { list: List, calendar: CalendarDays, map: MapIcon };
</script>

<div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
  <div class="flex items-center gap-1 sm:gap-2">
    <h1
      class="mr-auto font-display text-step1 leading-none whitespace-nowrap sm:text-step2 md:mr-2 md:text-step3"
    >
      <MonthPicker {month} {currentMonth} {monthHref} />
    </h1>
    <Button
      variant="outline"
      size="icon"
      href={monthHref(shiftMonth(month, -1))}
      aria-label={i18n.t.previousMonth}
      data-sveltekit-noscroll
    >
      <ChevronLeft />
    </Button>
    <Button
      variant="outline"
      size="icon"
      href={monthHref(shiftMonth(month, 1))}
      aria-label={i18n.t.nextMonth}
      data-sveltekit-noscroll
    >
      <ChevronRight />
    </Button>
    {#if view === 'calendar'}
      <Button
        variant="outline"
        href={todayHref}
        class={cn(
          'px-2 text-xs sm:px-3 sm:text-sm',
          isCurrentMonth && 'pointer-events-none opacity-50'
        )}
        aria-disabled={isCurrentMonth}
        data-sveltekit-noscroll
      >
        {i18n.t.today}
      </Button>
    {/if}
  </div>

  <nav
    aria-label={i18n.t.viewSwitcherLabel}
    class="grid grid-cols-3 rounded-xl border bg-muted/60 p-1 md:flex"
  >
    {#each VIEWS as option (option)}
      {@const Icon = VIEW_ICONS[option]}
      <a
        href={viewHref(option)}
        aria-current={option === view ? 'page' : undefined}
        data-sveltekit-noscroll
        data-sveltekit-replacestate
        class={cn(
          'flex items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors',
          option === view
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        <Icon size={15} />
        {i18n.t.views[option]}
      </a>
    {/each}
  </nav>
</div>

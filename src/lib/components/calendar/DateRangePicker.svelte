<script lang="ts">
  import { DATE_RANGES, type DateRange } from '$lib/date-range';
  import { getI18n } from '$lib/i18n/context';

  type Props = {
    selected: DateRange | null;
    /** Picking the active range again clears it. */
    onSelect: (range: DateRange | null) => void;
  };
  let { selected, onSelect }: Props = $props();

  const i18n = getI18n();
</script>

<div
  role="group"
  aria-label={i18n.t.dateRangeLabel}
  class="-mx-4 flex shrink-0 [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0"
>
  {#each DATE_RANGES as range (range)}
    <button
      type="button"
      class="chip shrink-0"
      aria-pressed={range === selected}
      onclick={() => onSelect(range === selected ? null : range)}
    >
      {i18n.t.dateRanges[range]}
    </button>
  {/each}
</div>

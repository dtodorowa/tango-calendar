<script lang="ts">
  import Moon from '@lucide/svelte/icons/moon';
  import Sun from '@lucide/svelte/icons/sun';
  import { getI18n } from '$lib/i18n/context';
  import { getThemeContext } from '$lib/theme/context';

  const i18n = getI18n();
  const themeContext = getThemeContext();
  const isDark = $derived(themeContext.theme === 'dark');
</script>

<button
  type="button"
  aria-label={i18n.t.darkMode}
  aria-pressed={isDark}
  title={i18n.t.darkMode}
  onclick={themeContext.toggle}
  class="flex size-9 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
>
  {#if isDark}
    <Sun size={18} />
  {:else}
    <Moon size={18} />
  {/if}
</button>

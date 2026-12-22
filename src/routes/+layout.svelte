<script lang="ts">
  import '../app.css';
  import favicon from '$lib/assets/favicon.svg';
  import { setI18n } from '$lib/i18n/context';
  import { applyTheme } from '$lib/theme/apply-theme';
  import { setThemeContext } from '$lib/theme/context';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  setI18n(() => data.locale);

  let theme = $derived(data.theme);

  setThemeContext({
    get theme() {
      return theme;
    },
    toggle() {
      theme = theme === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
    }
  });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

{@render children()}

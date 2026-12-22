<script lang="ts">
  import { getI18n } from '$lib/i18n/context';

  const i18n = getI18n();
</script>

<footer
  class="mt-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-6 text-center text-xs text-muted-foreground"
>
  <span>{i18n.t.footerNote}</span>
  <a href="/privacy" class="underline hover:text-foreground">{i18n.t.privacy}</a>
</footer>

<script lang="ts">
  import { getI18n } from '$lib/i18n/context';
  import { SITE_CONTACT } from '$lib/site';

  type Props = { reason: string };
  let { reason }: Props = $props();

  const i18n = getI18n();
</script>

<section
  class="flex flex-col gap-2 rounded-xl bg-destructive/10 p-5 text-sm"
  aria-labelledby="hidden-title"
>
  <h2 id="hidden-title" class="font-medium text-destructive">{i18n.m.hiddenTitle}</h2>
  <p class="break-words whitespace-pre-line">
    <span class="font-medium">{i18n.m.reason}:</span>
    {reason}
  </p>
  <p>{i18n.m.hiddenHelp(SITE_CONTACT.email)}</p>
</section>

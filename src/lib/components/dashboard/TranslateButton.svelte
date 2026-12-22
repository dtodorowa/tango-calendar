<script lang="ts">
  import Languages from '@lucide/svelte/icons/languages';
  import { Button } from '$lib/components/ui/button';
  import type { EventFormValues, TranslationValues } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import { LOCALE_NAMES } from '$lib/i18n/messages';
  import { LOCALES, type Locale } from '$lib/types';

  type Props = {
    sourceLang: Locale;
    texts: EventFormValues['translations'];
    pending: boolean;
    ontranslated: (translations: Partial<Record<Locale, TranslationValues>>) => void;
  };
  let { sourceLang, texts, pending = $bindable(), ontranslated }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);

  let failure = $state<ErrorCode | null>(null);
  let done = $state(false);

  const targets = $derived(LOCALES.filter((locale) => locale !== sourceLang));
  const targetNames = $derived(targets.map((locale) => LOCALE_NAMES[locale]).join(` ${d.and} `));
  const hasTitle = $derived(Boolean(texts[sourceLang].title.trim()));

  async function translate() {
    const wouldOverwrite = targets.some((locale) =>
      Object.values(texts[locale]).some((text) => text.trim())
    );
    if (wouldOverwrite && !confirm(d.form.translateConfirm(targetNames))) return;

    pending = true;
    failure = null;
    done = false;
    try {
      const response = await fetch('/dashboard/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceLang, ...texts[sourceLang] })
      });
      const result = (await response.json()) as {
        translations?: Partial<Record<Locale, TranslationValues>>;
        error?: ErrorCode;
      };
      if (result.translations) {
        ontranslated(result.translations);
        done = true;
      } else {
        failure = result.error ?? 'generic';
      }
    } catch {
      failure = 'generic';
    } finally {
      pending = false;
    }
  }
</script>

<div class="flex flex-col gap-1.5">
  <Button
    variant="outline"
    class="h-11 w-full bg-card sm:h-9 sm:w-auto sm:self-start"
    disabled={pending || !hasTitle}
    onclick={translate}
  >
    <Languages size={16} />
    {pending ? d.form.translating : d.form.translate(targetNames)}
  </Button>
  <p class="text-xs text-muted-foreground">{d.form.translateHint}</p>
  <div aria-live="polite" class="text-sm">
    {#if failure}
      <p class="text-destructive">{d.errors[failure]}</p>
    {:else if done}
      <p>{d.form.translated}</p>
    {/if}
  </div>
</div>

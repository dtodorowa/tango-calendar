<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import {
    emptyTranslation,
    hasText,
    type TextDraft,
    type TranslationMode,
    type TranslationValues
  } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import { LOCALE_NAMES } from '$lib/i18n/messages';
  import { LOCALES, type Locale } from '$lib/types';
  import type { FieldErrors } from '$lib/validation';
  import ChoiceGroup from './ChoiceGroup.svelte';
  import TranslationsDialog from './TranslationsDialog.svelte';

  type Props = {
    draft: TextDraft;
    savedMode: TranslationMode;
    /** Identifies the original text that the current translations belong to. */
    translatedFrom: string;
    errors: FieldErrors;
    canTranslate: boolean;
    translating: boolean;
  };
  let {
    draft = $bindable(),
    savedMode,
    translatedFrom = $bindable(),
    errors,
    canTranslate,
    translating = $bindable()
  }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);

  let mode = $derived(savedMode);
  let open = $state(false);
  let failure = $state<ErrorCode | null>(null);

  const targets = $derived(LOCALES.filter((locale) => locale !== draft.sourceLang));
  const source = $derived(draft.translations[draft.sourceLang]);
  const sourceKey = $derived(JSON.stringify([draft.sourceLang, source]));
  const hasTranslations = $derived(targets.some((locale) => hasText(draft.translations[locale])));
  const targetError = $derived(
    Object.entries(errors).find(([path]) =>
      targets.some((locale) => path.startsWith(`translations.${locale}.`))
    )?.[1]
  );

  const hint = $derived.by(() => {
    if (mode === 'original') {
      return hasTranslations ? d.form.translationsRemoved : d.form.originalHint;
    }
    if (!canTranslate) return d.form.manualHint;
    return d.form.autoHint(targets.map((locale) => LOCALE_NAMES[locale]).join(` ${d.and} `));
  });

  /** The original changed after this was translated, and nobody edited it by hand. */
  function isOutdated(locale: Locale) {
    return canTranslate && sourceKey !== translatedFrom && !draft.handEdited.includes(locale);
  }

  function needsTranslation(locale: Locale) {
    return isOutdated(locale) || !hasText(draft.translations[locale]);
  }

  // Outdated translations are sent empty, which makes the server translate them afresh.
  function submitted(locale: Locale): TranslationValues {
    return isOutdated(locale) ? emptyTranslation() : draft.translations[locale];
  }

  async function translate(locales: Locale[]) {
    const requestKey = sourceKey;
    translating = true;
    failure = null;
    try {
      const response = await fetch('/dashboard/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceLang: draft.sourceLang, targets: locales, ...source })
      });
      const result = (await response.json()) as {
        translations?: Partial<Record<Locale, TranslationValues>>;
        error?: ErrorCode;
      };
      if (!result.translations) {
        failure = result.error ?? 'generic';
        return;
      }
      Object.assign(draft.translations, result.translations);
      draft.handEdited = draft.handEdited.filter((locale) => !locales.includes(locale));
      translatedFrom = requestKey;
    } catch {
      failure = 'generic';
    } finally {
      translating = false;
    }
  }

  function openDialog() {
    open = true;
    if (!canTranslate || translating) return;
    failure = null;
    const missing = targets.filter(needsTranslation);
    if (missing.length > 0) translate(missing);
  }
</script>

<div class="flex flex-col gap-2">
  <ChoiceGroup
    name="translationMode"
    type="radio"
    legend={d.form.otherLanguages}
    options={[
      {
        value: 'auto' as const,
        label: canTranslate ? d.form.otherLanguagesAuto : d.form.otherLanguagesManual
      },
      { value: 'original' as const, label: d.form.otherLanguagesOriginal }
    ]}
    selected={[mode]}
    error={targetError}
    onchange={(value) => (mode = value)}
  />
  <div class="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
    <p class="text-xs text-muted-foreground" aria-live="polite">{hint}</p>
    {#if mode === 'auto'}
      <Button variant="link" class="h-8 px-0" disabled={!source.title.trim()} onclick={openDialog}>
        {d.form.checkTranslations}
      </Button>
    {/if}
  </div>
</div>

<!-- The dialog renders outside the form, so the texts are submitted from here. -->
{#each targets as locale (locale)}
  {@const texts = submitted(locale)}
  <input type="hidden" name="title_{locale}" value={texts.title} />
  <input type="hidden" name="description_{locale}" value={texts.description} />
  <input type="hidden" name="note_{locale}" value={texts.note} />
  {#if draft.handEdited.includes(locale)}
    <input type="hidden" name="handEdited" value={locale} />
  {/if}
{/each}

<TranslationsDialog
  bind:open
  bind:draft
  {targets}
  {errors}
  {canTranslate}
  {translating}
  {failure}
  ontranslate={(locale) =>
    translate(targets.filter((target) => target === locale || needsTranslation(target)))}
/>

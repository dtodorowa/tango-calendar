<script lang="ts">
  import Languages from '@lucide/svelte/icons/languages';
  import { Button } from '$lib/components/ui/button';
  import * as Dialog from '$lib/components/ui/dialog';
  import type { TextDraft } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import { LOCALE_NAMES } from '$lib/i18n/messages';
  import type { Locale } from '$lib/types';
  import type { FieldErrors } from '$lib/validation';
  import LocaleTextFields from './LocaleTextFields.svelte';

  type Props = {
    open: boolean;
    draft: TextDraft;
    targets: Locale[];
    errors: FieldErrors;
    canTranslate: boolean;
    translating: boolean;
    failure: ErrorCode | null;
    ontranslate: (locale: Locale) => void;
  };
  let {
    open = $bindable(),
    draft = $bindable(),
    targets,
    errors,
    canTranslate,
    translating,
    failure,
    ontranslate
  }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);

  let locale = $derived(targets[0]);
  const source = $derived(draft.translations[draft.sourceLang]);
  const texts = $derived(draft.translations[locale]);
  const isHandEdited = $derived(draft.handEdited.includes(locale));

  function markHandEdited() {
    if (!isHandEdited) draft.handEdited.push(locale);
  }

  function translateAgain() {
    if (isHandEdited && !confirm(d.form.translateConfirm(LOCALE_NAMES[locale]))) return;
    ontranslate(locale);
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content>
    <div class="flex flex-col gap-1">
      <Dialog.Title class="font-display text-step1">{d.form.translations}</Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground">
        {d.form.translationsHint}
      </Dialog.Description>
    </div>

    <div class="flex gap-2">
      {#each targets as target (target)}
        <button
          type="button"
          class="chip h-9"
          aria-pressed={target === locale}
          onclick={() => (locale = target)}
        >
          {LOCALE_NAMES[target]}
        </button>
      {/each}
    </div>

    <div class="flex flex-col gap-4" oninput={markHandEdited}>
      <LocaleTextFields
        {locale}
        bind:texts={draft.translations[locale]}
        {errors}
        readonly={translating}
        showDescription={Boolean(source.description.trim() || texts.description)}
        showNote={Boolean(source.note.trim() || texts.note)}
      />
    </div>

    <div aria-live="polite" class="text-xs text-muted-foreground empty:hidden">
      {#if translating}
        {d.form.translating}
      {:else if failure}
        <span class="text-sm text-destructive">{d.errors[failure]}</span>
      {:else if canTranslate && isHandEdited}
        {d.form.handEdited}
      {/if}
    </div>

    <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
      {#if canTranslate}
        <Button
          variant="ghost"
          class="h-11 w-full sm:h-9 sm:w-auto"
          disabled={translating}
          onclick={translateAgain}
        >
          <Languages size={16} />
          {d.form.translateAgain}
        </Button>
      {/if}
      <Button
        class="h-11 w-full sm:ml-auto sm:h-9 sm:w-auto sm:px-5"
        onclick={() => (open = false)}
      >
        {d.form.done}
      </Button>
    </div>
  </Dialog.Content>
</Dialog.Root>

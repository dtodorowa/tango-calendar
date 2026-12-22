<script lang="ts">
  import type { TranslationValues } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import type { Locale } from '$lib/types';
  import type { FieldErrors } from '$lib/validation';
  import FormField from './FormField.svelte';

  type Props = {
    locale: Locale;
    texts: TranslationValues;
    errors: FieldErrors;
    readonly: boolean;
    /** The original text: submitted with the form, and its title is required. */
    primary?: boolean;
    showDescription?: boolean;
    showNote?: boolean;
  };
  let {
    locale,
    texts = $bindable(),
    errors,
    readonly,
    primary = false,
    showDescription = true,
    showNote = true
  }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);
</script>

<FormField id="title-{locale}" label={d.form.title} error={errors[`translations.${locale}.title`]}>
  {#snippet children({ describedBy, invalid })}
    <input
      id="title-{locale}"
      name={primary ? `title_${locale}` : undefined}
      lang={locale}
      required={primary}
      maxlength={160}
      bind:value={texts.title}
      {readonly}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      class="field h-10"
    />
  {/snippet}
</FormField>

{#if showDescription}
  <FormField
    id="description-{locale}"
    label={d.form.description}
    error={errors[`translations.${locale}.description`]}
  >
    {#snippet children({ describedBy, invalid })}
      <textarea
        id="description-{locale}"
        name={primary ? `description_${locale}` : undefined}
        lang={locale}
        rows={4}
        bind:value={texts.description}
        {readonly}
        maxlength={4000}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        class="field py-2"></textarea>
    {/snippet}
  </FormField>
{/if}

{#if showNote}
  <FormField
    id="note-{locale}"
    label={d.form.note}
    hint={primary ? d.form.noteHint : undefined}
    error={errors[`translations.${locale}.note`]}
  >
    {#snippet children({ describedBy, invalid })}
      <input
        id="note-{locale}"
        name={primary ? `note_${locale}` : undefined}
        lang={locale}
        maxlength={120}
        bind:value={texts.note}
        {readonly}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        class="field h-10"
      />
    {/snippet}
  </FormField>
{/if}

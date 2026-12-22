<script lang="ts">
  import { switchSourceLanguage, type EventFormValues, type TextDraft } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import { LOCALE_NAMES } from '$lib/i18n/messages';
  import { CATEGORIES, LOCALES, TAGS } from '$lib/types';
  import type { FieldErrors } from '$lib/validation';
  import ChoiceGroup from './ChoiceGroup.svelte';
  import EventTranslations from './EventTranslations.svelte';
  import LocaleTextFields from './LocaleTextFields.svelte';

  type Props = { values: EventFormValues; errors: FieldErrors; canTranslate: boolean };
  let { values, errors, canTranslate }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);

  // Compared as a string: reloading the page data (e.g. after cancelling a date)
  // brings a new but equal object, which must not discard unsaved typing.
  const savedDraft = $derived(
    JSON.stringify({
      sourceLang: values.sourceLang,
      translations: values.translations,
      handEdited: values.handEdited
    } satisfies TextDraft)
  );
  let draft = $derived.by(() => {
    const editable = $state(JSON.parse(savedDraft) as TextDraft);
    return editable;
  });
  let translatedFrom = $derived.by(() => {
    const saved = JSON.parse(savedDraft) as TextDraft;
    return JSON.stringify([saved.sourceLang, saved.translations[saved.sourceLang]]);
  });

  let translating = $state(false);
</script>

<section class="surface flex flex-col gap-5 p-5">
  <h2 class="font-display text-step1">{d.form.sectionWhat}</h2>

  <!-- inert, not disabled: a disabled radio would drop out of the submitted form. -->
  <div inert={translating}>
    <ChoiceGroup
      name="sourceLang"
      type="radio"
      legend={d.form.language}
      options={LOCALES.map((locale) => ({ value: locale, label: LOCALE_NAMES[locale] }))}
      selected={[draft.sourceLang]}
      onchange={(locale) => (draft = switchSourceLanguage(draft, locale))}
    />
  </div>

  {#key draft.sourceLang}
    <LocaleTextFields
      locale={draft.sourceLang}
      bind:texts={draft.translations[draft.sourceLang]}
      {errors}
      readonly={translating}
      primary
    />
  {/key}

  <EventTranslations
    bind:draft
    savedMode={values.translationMode}
    bind:translatedFrom
    {errors}
    {canTranslate}
    bind:translating
  />

  <ChoiceGroup
    name="categories"
    legend={d.form.categories}
    options={CATEGORIES.map((category) => ({
      value: category,
      label: i18n.t.categories[category]
    }))}
    selected={values.categories}
    error={errors.categories}
  />

  <ChoiceGroup
    name="tags"
    legend={d.form.tags}
    options={TAGS.map((tag) => ({ value: tag, label: i18n.t.tags[tag] }))}
    selected={values.tags}
  />
</section>

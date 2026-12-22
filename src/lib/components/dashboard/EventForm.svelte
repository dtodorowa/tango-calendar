<script lang="ts">
  import { enhance } from '$app/forms';
  import { Button } from '$lib/components/ui/button';
  import type { EventFormValues } from '$lib/event-form';
  import { getI18n } from '$lib/i18n/context';
  import type { ErrorCode } from '$lib/i18n/dashboard';
  import type { Organization, Photo, Venue } from '$lib/types';
  import { MODERATION_NOTE_LIMIT, type FieldErrors } from '$lib/validation';
  import EventPriceFields from './EventPriceFields.svelte';
  import EventScheduleFields from './EventScheduleFields.svelte';
  import EventTextFields from './EventTextFields.svelte';
  import EventVenueFields from './EventVenueFields.svelte';
  import FormField from './FormField.svelte';
  import PhotoField from './PhotoField.svelte';

  type Props = {
    action: string;
    values: EventFormValues;
    errors?: FieldErrors;
    formError?: ErrorCode;
    organizations: Organization[];
    venues: Venue[];
    canTranslate: boolean;
    /** The stored photo; null for a new event. */
    photo?: Photo | null;
    /** Editing another organizer's event: leave a note, no publishing or uploads. */
    isModerating?: boolean;
  };
  let {
    action,
    values,
    errors = {},
    formError,
    organizations,
    venues,
    canTranslate,
    photo = null,
    isModerating = false
  }: Props = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);

  let orgId = $derived(values.orgId);
  const orgVenues = $derived(venues.filter((venue) => venue.orgId === orgId));
  const errorCount = $derived(Object.keys(errors).length + (formError ? 1 : 0));
  let pending = $state(false);
</script>

<form
  method="POST"
  enctype="multipart/form-data"
  {action}
  novalidate
  use:enhance={() => {
    pending = true;
    return async ({ update }) => {
      await update({ reset: false });
      pending = false;
    };
  }}
  class="flex flex-col gap-4"
>
  {#if organizations.length > 1}
    <label class="surface flex flex-col gap-1.5 p-5">
      <span class="text-sm font-medium">{d.form.organizer}</span>
      <select name="orgId" bind:value={orgId} class="field h-10">
        {#each organizations as organization (organization.id)}
          <option value={organization.id}>{organization.name}</option>
        {/each}
      </select>
    </label>
  {:else}
    <input type="hidden" name="orgId" value={orgId} />
  {/if}

  <EventTextFields {values} {errors} {canTranslate} />
  {#if photo || !isModerating}
    <section class="surface p-5">
      <PhotoField
        name="photo"
        label={d.media.eventPhoto}
        hint={isModerating ? i18n.m.photoHint : d.media.eventPhotoHint}
        current={photo?.card ?? null}
        shape="wide"
        error={errors.photo}
        canUpload={!isModerating}
      />
    </section>
  {/if}
  <EventScheduleFields {values} {errors} />
  {#key orgId}
    <EventVenueFields {values} {errors} venues={orgVenues} />
  {/key}
  <EventPriceFields {values} {errors} />

  <section class="surface flex flex-col gap-4 p-5">
    {#if isModerating}
      <FormField id="moderation-note" label={i18n.m.editNote} hint={i18n.m.editNoteHint}>
        {#snippet children({ describedBy })}
          <textarea
            id="moderation-note"
            name="moderationNote"
            rows="2"
            maxlength={MODERATION_NOTE_LIMIT}
            aria-describedby={describedBy}
            class="field py-2"></textarea>
        {/snippet}
      </FormField>
    {:else}
      <label class="flex items-start gap-3">
        <input
          type="checkbox"
          name="publish"
          checked={values.publish}
          class="mt-0.5 size-4 accent-primary"
        />
        <span class="flex flex-col gap-0.5">
          <span class="text-sm font-medium">{d.form.publish}</span>
          <span class="text-xs text-muted-foreground">{d.form.publishHint}</span>
        </span>
      </label>
    {/if}

    {#if errorCount > 0}
      <p class="text-sm text-destructive" role="alert">
        {formError ? d.errors[formError] : d.errors.required}
      </p>
    {/if}

    <Button type="submit" class="h-11 w-full sm:w-auto sm:self-start sm:px-6" disabled={pending}
      >{d.form.save}</Button
    >
  </section>
</form>

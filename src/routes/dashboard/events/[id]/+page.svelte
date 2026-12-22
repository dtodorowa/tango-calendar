<script lang="ts">
  import { enhance } from '$app/forms';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import EventForm from '$lib/components/dashboard/EventForm.svelte';
  import EventHistory from '$lib/components/moderation/EventHistory.svelte';
  import HiddenNotice from '$lib/components/moderation/HiddenNotice.svelte';
  import ModeratePanel from '$lib/components/moderation/ModeratePanel.svelte';
  import { Button } from '$lib/components/ui/button';
  import { formatShortDate } from '$lib/format';
  import { getI18n } from '$lib/i18n/context';
  import { SITE } from '$lib/site';
  import { cn } from '$lib/utils';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);
  const organizations = $derived(
    data.isOwnEvent
      ? data.memberships.map((membership) => membership.organization)
      : [data.organizer]
  );
  const failedSave = $derived(form && 'values' in form ? form : null);
</script>

<svelte:head>
  <title>{d.form.editTitle} · {SITE.fullName}</title>
</svelte:head>

<div class="flex flex-wrap items-center justify-between gap-2">
  <a
    href="/dashboard"
    class="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft size={16} />
    {d.myArea}
  </a>
  {#if data.status === 'published' && !data.hiddenReason}
    <a
      href="/events/{data.eventId}"
      class="flex items-center gap-1.5 text-sm text-primary hover:underline"
    >
      <ExternalLink size={14} />
      {d.events.view}
    </a>
  {/if}
</div>

<div class="flex flex-col gap-1">
  <h1 class="font-display text-step3">
    {d.form.editTitle}
  </h1>
  {#if !data.isOwnEvent}
    <p class="text-muted-foreground">{i18n.m.editIntro(data.organizer.name)}</p>
  {/if}
</div>

{#if data.hiddenReason && !data.isModerator}
  <HiddenNotice reason={data.hiddenReason} />
{/if}
{#if data.isModerator && (data.status === 'published' || data.hiddenReason)}
  <ModeratePanel
    hiddenReason={data.hiddenReason}
    reason={form && 'reason' in form ? form.reason : undefined}
    error={form && 'hideError' in form ? form.hideError : undefined}
    done={form && 'moderated' in form ? form.moderated : undefined}
    emailed={form && 'emailed' in form ? form.emailed : undefined}
  />
{/if}

{#if data.photoFailed && !failedSave}
  <p class="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
    {d.media.photoFailed}
  </p>
{/if}
{#if data.translationFailed && !failedSave}
  <p class="rounded-lg bg-sand px-4 py-3 text-sm text-sand-foreground" role="alert">
    {d.form.savedUntranslated}
  </p>
{:else if data.saved && !data.photoFailed && !failedSave}
  <p class="rounded-lg bg-cat-workshop px-4 py-3 text-sm text-cat-workshop-strong" role="status">
    {d.form.saved}
  </p>
{/if}

{#if data.dates.length > 0}
  <section class="surface flex flex-col gap-3 p-5">
    <div class="flex flex-col gap-1">
      <h2 class="font-display text-step1">{d.form.dates}</h2>
      <p class="text-sm text-muted-foreground">{d.form.datesHint}</p>
    </div>
    <ul class="flex flex-col divide-y">
      {#each data.dates as date (date.start)}
        <li class="flex items-center justify-between gap-3 py-2">
          <span class={cn('text-sm', date.cancelled && 'text-muted-foreground line-through')}>
            {formatShortDate(date.dateKey, i18n.locale)}
          </span>
          <form
            method="POST"
            action={date.cancelled ? '?/restoreDate' : '?/cancelDate'}
            use:enhance={() =>
              ({ update }) =>
                update({ reset: false })}
          >
            <input type="hidden" name="date" value={date.dateKey} />
            <Button type="submit" variant="outline" size="sm" class="bg-card">
              {date.cancelled ? d.form.restoreDate : d.form.cancelDate}
            </Button>
          </form>
        </li>
      {/each}
    </ul>
  </section>
{/if}

{#key failedSave}
  <EventForm
    action="?/save"
    values={failedSave?.values ?? data.values}
    errors={failedSave?.errors}
    formError={failedSave?.formError}
    {organizations}
    venues={data.venues}
    canTranslate={data.canTranslate}
    photo={data.photo}
    isModerating={!data.isOwnEvent}
  />
{/key}

<EventHistory entries={data.history} />

{#if data.isOwnEvent}
  <form
    method="POST"
    action="?/delete"
    onsubmit={(event) => {
      if (!confirm(d.form.deleteConfirm)) event.preventDefault();
    }}
    class="flex justify-end"
  >
    <Button type="submit" variant="destructive" class="h-11 w-full sm:h-9 sm:w-auto">
      {d.form.delete}
    </Button>
  </form>
{/if}

<script lang="ts">
  import ShieldCheck from '@lucide/svelte/icons/shield-check';
  import Plus from '@lucide/svelte/icons/plus';
  import EventSummaryList from '$lib/components/dashboard/EventSummaryList.svelte';
  import OrganizerForm from '$lib/components/dashboard/OrganizerForm.svelte';
  import ModerationNotices from '$lib/components/moderation/ModerationNotices.svelte';
  import { Button } from '$lib/components/ui/button';
  import { getI18n } from '$lib/i18n/context';
  import { SITE } from '$lib/site';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();

  const i18n = getI18n();
  const d = $derived(i18n.d);
  const hasOrganizer = $derived(data.memberships.length > 0);
  const failed = $derived(form && 'values' in form ? form : null);
</script>

<svelte:head>
  <title>{d.myArea} · {SITE.fullName}</title>
</svelte:head>

{#if data.isModerator}
  <a
    href="/dashboard/moderation"
    class="surface flex items-center gap-2 p-4 text-sm font-medium hover:shadow-md"
  >
    <ShieldCheck size={18} class="text-primary" />
    {i18n.m.title}
    {#if data.openReports > 0}
      <span class="rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive">
        {i18n.m.openReports(data.openReports)}
      </span>
    {/if}
  </a>
{/if}

{#if !hasOrganizer}
  <div class="flex flex-col gap-2">
    <h1 class="font-display text-step3">{d.organizer.createTitle}</h1>
    <p class="text-muted-foreground">{d.organizer.createIntro}</p>
  </div>
  <OrganizerForm
    action="?/createOrganizer"
    values={failed?.values ?? {
      name: '',
      email: data.userEmail ?? '',
      phone: '',
      website: '',
      socialLinks: []
    }}
    errors={failed?.errors}
    formError={failed?.formError}
    submitLabel={d.organizer.create}
  />
{:else}
  <div class="flex flex-wrap items-end justify-between gap-3">
    <div class="flex flex-col gap-1">
      <h1 class="font-display text-step3">{d.myArea}</h1>
      <ul class="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {#each data.memberships as { organization } (organization.id)}
          <li>
            {organization.name} ·
            <a href="/dashboard/organizers/{organization.id}" class="text-primary hover:underline">
              {d.organizer.edit}
            </a>
          </li>
        {/each}
      </ul>
    </div>
    <Button href="/dashboard/events/new" class="h-11 w-full gap-1.5 px-4 sm:h-10 sm:w-auto">
      <Plus />
      {d.events.newEvent}
    </Button>
  </div>

  <ModerationNotices notices={data.notices} />

  <section class="flex flex-col gap-3">
    <h2 class="font-display text-step1">{d.events.title}</h2>
    {#if data.events.length === 0}
      <p class="surface p-5 text-sm text-muted-foreground">{d.events.none}</p>
    {:else}
      <EventSummaryList events={data.events} showOrganizer={data.memberships.length > 1} />
    {/if}
  </section>
{/if}

<script lang="ts">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import EventSummaryList from '$lib/components/dashboard/EventSummaryList.svelte';
  import ReportList from '$lib/components/moderation/ReportList.svelte';
  import { getI18n } from '$lib/i18n/context';
  import { SITE } from '$lib/site';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  const i18n = getI18n();
  const m = $derived(i18n.m);
  const sections = $derived([
    { title: m.hiddenEvents, none: m.noHiddenEvents, events: data.hidden },
    { title: m.publishedEvents, none: m.noPublishedEvents, events: data.published }
  ]);
</script>

<svelte:head>
  <title>{m.title} · {SITE.fullName}</title>
</svelte:head>

<a
  href="/dashboard"
  class="flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground"
>
  <ArrowLeft size={16} />
  {i18n.d.myArea}
</a>

<div class="flex flex-col gap-2">
  <h1 class="font-display text-step3">{m.title}</h1>
  <p class="text-muted-foreground">{m.intro}</p>
</div>

<section class="flex flex-col gap-3">
  <h2 class="font-display text-step1">{m.reports}</h2>
  {#if data.reports.length === 0}
    <p class="surface p-5 text-sm text-muted-foreground">{m.noReports}</p>
  {:else}
    <ReportList reports={data.reports} />
  {/if}
</section>

{#each sections as section (section.title)}
  <section class="flex flex-col gap-3">
    <h2 class="font-display text-step1">{section.title}</h2>
    {#if section.events.length === 0}
      <p class="surface p-5 text-sm text-muted-foreground">{section.none}</p>
    {:else}
      <EventSummaryList events={section.events} showOrganizer />
    {/if}
  </section>
{/each}

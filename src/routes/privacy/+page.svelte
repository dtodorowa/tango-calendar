<script lang="ts">
  import { page } from '$app/state';
  import AppHeader from '$lib/components/layout/AppHeader.svelte';
  import SiteFooter from '$lib/components/layout/SiteFooter.svelte';
  import { getI18n } from '$lib/i18n/context';
  import { privacyMessages } from '$lib/i18n/privacy';
  import { SITE } from '$lib/site';
  import { LOCALES } from '$lib/types';

  const i18n = getI18n();
  const copy = $derived(privacyMessages[i18n.locale]);
  const canonical = $derived(`${page.url.origin}/privacy`);
</script>

<svelte:head>
  <title>{copy.title} · {SITE.fullName}</title>
  <link rel="canonical" href={canonical} />
  {#each LOCALES as locale (locale)}
    <link rel="alternate" hreflang={locale} href="{canonical}?lang={locale}" />
  {/each}
</svelte:head>

<AppHeader />

<main class="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-10">
  <div class="flex flex-col gap-2">
    <h1 class="font-display text-step3">{copy.title}</h1>
    <p class="text-sm text-muted-foreground">{copy.updated}</p>
  </div>

  {#each copy.sections as section (section.heading)}
    <section class="flex flex-col gap-2">
      <h2 class="font-display text-step1">{section.heading}</h2>
      {#each section.paragraphs as paragraph (paragraph)}
        <p class="break-words">{paragraph}</p>
      {/each}
    </section>
  {/each}
</main>

<SiteFooter />

<script lang="ts">
  import { page } from '$app/state';
  import { getI18n } from '$lib/i18n/context';
  import { SITE } from '$lib/site';
  import { LOCALES, type Locale } from '$lib/types';

  type Props = {
    title: string;
    description: string;
    canonical: string;
    type?: 'website' | 'profile';
    /** Absolute URL; the site-wide card is used when missing. */
    image?: string | null;
    /** `summary` suits small square images such as logos. */
    card?: 'summary' | 'summary_large_image';
  };
  let {
    title,
    description,
    canonical,
    type = 'website',
    image,
    card = 'summary_large_image'
  }: Props = $props();

  const OPEN_GRAPH_LOCALE: Record<Locale, string> = { de: 'de_DE', en: 'en_GB', fr: 'fr_FR' };

  const i18n = getI18n();
  const otherLocales = $derived(LOCALES.filter((locale) => locale !== i18n.locale));
</script>

<svelte:head>
  <meta name="description" content={description} />
  <link rel="canonical" href={canonical} />
  {#each LOCALES as locale (locale)}
    <link rel="alternate" hreflang={locale} href="{canonical}?lang={locale}" />
  {/each}
  <link rel="alternate" hreflang="x-default" href={canonical} />
  <meta property="og:site_name" content={SITE.fullName} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:type" content={type} />
  <meta property="og:url" content={canonical} />
  <meta property="og:locale" content={OPEN_GRAPH_LOCALE[i18n.locale]} />
  {#each otherLocales as locale (locale)}
    <meta property="og:locale:alternate" content={OPEN_GRAPH_LOCALE[locale]} />
  {/each}
  {#if image}
    <meta property="og:image" content={image} />
    <meta property="og:image:alt" content={title} />
  {:else}
    <meta property="og:image" content="{page.url.origin}{SITE.socialCard.path}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content={String(SITE.socialCard.width)} />
    <meta property="og:image:height" content={String(SITE.socialCard.height)} />
    <meta property="og:image:alt" content={SITE.fullName} />
  {/if}
  <meta name="twitter:card" content={image ? card : 'summary_large_image'} />
</svelte:head>

<script lang="ts">
  import { page } from "$app/state";
  import { SITE } from "$lib/site";

  // One place for title, description, canonical URL and link-preview tags.
  let {
    title,
    description,
    type = "website",
  }: {
    title: string;
    description: string;
    type?: "website" | "article";
  } = $props();

  const url = $derived(SITE + page.url.pathname);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content={type} />
  <meta property="og:site_name" content="aster0" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta name="twitter:card" content="summary" />
</svelte:head>

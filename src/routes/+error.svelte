<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { page } from "$app/state";
  import { color, font } from "$lib/tokens.stylex";

  const s = stylex.create({
    page: {
      display: "grid",
      placeContent: "center",
      gap: 12,
      minHeight: "100dvh",
      paddingInline: 16,
      fontFamily: font["--font-mono"],
      fontSize: "0.875rem",
      color: color["--color-muted"],
      textAlign: "center",
    },
    code: { fontSize: "2rem", color: color["--color-fg"] },
    link: {
      color: {
        default: color["--color-link"],
        ":hover": color["--color-link-hover"],
      },
    },
  });
</script>

<svelte:head>
  <title>{page.status} · aster0</title>
  <!-- The empty set, for a page that is not there. -->
  <link
    rel="icon"
    href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230d1117'/%3E%3Ctext x='16' y='23' font-size='20' text-anchor='middle' fill='%239198a1' font-family='monospace'%3E%E2%88%85%3C/text%3E%3C/svg%3E"
  />
</svelte:head>

<main {...stylex.attrs(s.page)}>
  <p {...stylex.attrs(s.code)}>{page.status}</p>
  {#if page.status === 404}
    <p>{page.url.pathname} ∉ pages</p>
  {:else}
    <p>{page.error?.message}</p>
  {/if}
  <a href="/" {...stylex.attrs(s.link)}>cd ~</a>
</main>

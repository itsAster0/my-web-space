<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import Footer from "$lib/components/Footer.svelte";
  import Meta from "$lib/components/Meta.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import Row from "$lib/components/Row.svelte";
  import Section from "$lib/components/Section.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  // Newest year first; posts already arrive newest first.
  const years = $derived(
    Object.entries(
      Object.groupBy(data.posts, (p) => p.date.slice(0, 4) || "undated"),
    ).sort(([a], [b]) => b.localeCompare(a)),
  );

  const s = stylex.create({
    page: {
      maxWidth: "30rem",
      marginInline: "auto",
      paddingTop: { default: 48, "@media (min-width: 640px)": 96 },
      paddingBottom: 40,
      paddingInline: 16,
      fontSize: "0.9375rem",
      lineHeight: 1.65,
    },
    back: {
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-link"],
      },
    },
    title: {
      marginTop: 28,
      fontSize: "0.9375rem",
      fontWeight: 600,
      color: color["--color-fg"],
    },
    intro: { marginTop: 12, color: color["--color-muted"] },
    count: {
      marginTop: 12,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    empty: { marginTop: 40, color: color["--color-subtle"] },
  });
</script>

<Meta
  title="writing · aster0"
  description="Notes on what aster0 builds and how it works."
/>

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <a href="/" {...stylex.attrs(s.back)}>cd ..</a>
  </Reveal>

  <Reveal step={1}>
    <h1 {...stylex.attrs(s.title)}>writing</h1>
    <p {...stylex.attrs(s.intro)}>
      notes on how my projects work and what broke along the way.
    </p>
    <p {...stylex.attrs(s.count)}>
      $ ls posts | wc -l → {data.posts.length}
    </p>
  </Reveal>

  {#each years as [year, posts], i (year)}
    <Reveal step={i + 2}>
      <Section label={year} index={i + 1}>
        {#each posts ?? [] as post (post.href)}
          <Row
            href={post.href}
            title={post.title}
            subtitle={post.description}
            meta={post.date.slice(5) || undefined}
          />
        {/each}
      </Section>
    </Reveal>
  {:else}
    <p {...stylex.attrs(s.empty)}>nothing here yet. ∅</p>
  {/each}

  <Reveal step={years.length + 2}>
    <Footer />
  </Reveal>
</main>

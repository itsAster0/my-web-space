<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { goto } from "$app/navigation";
  import { color, font } from "$lib/tokens.stylex";
  import FindBar from "$lib/components/FindBar.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import Meta from "$lib/components/Meta.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import Row from "$lib/components/Row.svelte";
  import Section from "$lib/components/Section.svelte";
  import { fuzzyFilter } from "$lib/fuzzy";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  let q = $state("");
  const searching = $derived(q.trim().length > 0);
  const matched = $derived(
    fuzzyFilter(data.posts, q, [
      { value: (p) => p.title, weight: 2 },
      { value: (p) => p.description, weight: 1.2 },
      { value: (p) => p.date, weight: 1 },
      { value: (p) => p.href, weight: 1 },
    ]),
  );

  // Newest year first; posts already arrive newest first.
  const years = $derived(
    Object.entries(
      Object.groupBy(data.posts, (p) => p.date.slice(0, 4) || "undated"),
    ).sort(([a], [b]) => b.localeCompare(a)),
  );

  const s = stylex.create({
    page: {
      maxWidth: { default: "30rem", "@media (min-width: 1024px)": "36rem" },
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
    <FindBar
      bind:value={q}
      placeholder="find in writing…"
      label="fuzzy find posts"
      matches={matched.length}
      total={data.posts.length}
      onenter={() => matched[0] && goto(matched[0].href)}
    />
  </Reveal>

  {#if searching}
    {#if matched.length}
      <Section label="matches" index={1}>
        {#each matched as post (post.href)}
          <Row
            href={post.href}
            title={post.title}
            subtitle={post.description}
            meta={post.date || undefined}
          />
        {/each}
      </Section>
    {:else}
      <p {...stylex.attrs(s.empty)}>nothing matches "{q.trim()}". ∅</p>
    {/if}
  {:else}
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
  {/if}

  <Reveal step={years.length + 2}>
    <Footer />
  </Reveal>
</main>

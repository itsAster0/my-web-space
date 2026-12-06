<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import FindBar from "$lib/components/FindBar.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import Meta from "$lib/components/Meta.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import Row from "$lib/components/Row.svelte";
  import Section from "$lib/components/Section.svelte";
  import { fuzzyFilter } from "$lib/fuzzy";
  import { byline } from "$lib/reading";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const bookmarks = $derived(data.bookmarks);

  let q = $state("");
  const searching = $derived(q.trim().length > 0);
  const matched = $derived(
    fuzzyFilter(bookmarks, q, [
      { value: (b) => b.title, weight: 2 },
      { value: (b) => b.tags.map((t) => `#${t}`).join(" "), weight: 1.5 },
      { value: (b) => b.host, weight: 1.3 },
      { value: (b) => b.date, weight: 1 },
    ]),
  );

  const months = $derived(
    Object.entries(
      Object.groupBy(bookmarks, (b) => b.date.slice(0, 7) || "undated"),
    ),
  );
  const label = (ym: string) =>
    ym === "undated"
      ? ym
      : new Date(`${ym}-01T00:00:00Z`)
          .toLocaleDateString("en", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })
          .toLowerCase();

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
  title="reading · aster0"
  description="Articles and papers aster0 has read and liked."
/>

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <a href="/" {...stylex.attrs(s.back)}>cd ..</a>
  </Reveal>

  <Reveal step={1}>
    <h1 {...stylex.attrs(s.title)}>reading</h1>
    <p {...stylex.attrs(s.intro)}>
      articles and papers i read and would hand to a friend.
    </p>
    <p {...stylex.attrs(s.count)}>
      $ wc -l bookmarks → {bookmarks.length}
    </p>
    <FindBar
      bind:value={q}
      placeholder="find in reading…"
      label="fuzzy find bookmarks"
      matches={matched.length}
      total={bookmarks.length}
      onenter={() =>
        matched[0] &&
        window.open(matched[0].href, "_blank", "noopener,noreferrer")}
    />
  </Reveal>

  {#if searching}
    {#if matched.length}
      <Section label="matches" index={1}>
        {#each matched as b (b.href)}
          <Row
            href={b.href}
            title={b.title}
            subtitle={byline(b)}
            meta={b.date.slice(5) || undefined}
          />
        {/each}
      </Section>
    {:else}
      <p {...stylex.attrs(s.empty)}>nothing matches "{q.trim()}". ∅</p>
    {/if}
  {:else}
    {#each months as [ym, items], i (ym)}
      <Reveal step={i + 2}>
        <Section label={label(ym)} index={i + 1}>
          {#each items ?? [] as b (b.href)}
            <Row
              href={b.href}
              title={b.title}
              subtitle={byline(b)}
              meta={b.date.slice(8) || undefined}
            />
          {/each}
        </Section>
      </Reveal>
    {:else}
      <p {...stylex.attrs(s.empty)}>nothing here yet. ∅</p>
    {/each}
  {/if}

  <Reveal step={months.length + 2}>
    <Footer />
  </Reveal>
</main>

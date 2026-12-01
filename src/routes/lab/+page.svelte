<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { goto } from "$app/navigation";
  import FindBar from "$lib/components/FindBar.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import { fuzzyFilter } from "$lib/fuzzy";
  import { labPages } from "$lib/lab";
  import Preview from "$lib/lab/Preview.svelte";
  import { solved } from "$lib/lab/challenge";
  import { onMount } from "svelte";

  // `ls` is reading order; `ls -t` sorts by the year of each result, oldest first.
  let byYear = $state(false);
  let group = $state("all");
  let q = $state("");
  let done: Set<string> = $state(new Set());
  // The ∎ under the grid opens a random note, picked in the browser.
  let pick = $state<string>(labPages[0].href);
  onMount(() => {
    done = solved();
    pick = labPages[Math.floor(Math.random() * labPages.length)].href;
  });
  // arXiv archives, coarsened: math.DS → math, cond-mat.stat-mech → cond-mat.
  const archive = (field: string) => field.split(".")[0];
  const GROUPS = ["all", ...new Set(labPages.map((p) => archive(p.field)))];
  const scoped = $derived(
    labPages
      .filter((p) => group === "all" || archive(p.field) === group)
      .toSorted((a, b) => (byYear ? a.year - b.year : 0)),
  );
  const shown = $derived(
    fuzzyFilter(scoped, q, [
      { value: (p) => p.title, weight: 2 },
      { value: (p) => p.field, weight: 1.3 },
      { value: (p) => String(p.year), weight: 1.2 },
      { value: (p) => p.href, weight: 1.2 },
      { value: (p) => p.blurb, weight: 1 },
      { value: (p) => p.spec, weight: 0.9 },
    ]),
  );
  const yearText = (y: number) => (y < 0 ? `${-y} BC` : `${y}`);
  import { color, font } from "$lib/tokens.stylex";

  const s = stylex.create({
    page: {
      maxWidth: "42rem",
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
      fontSize: "1.25rem",
      fontWeight: 600,
      letterSpacing: "-0.01em",
      color: color["--color-fg"],
    },
    intro: { marginTop: 8, maxWidth: "34rem", color: color["--color-muted"] },
    bar: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 4,
      marginTop: 28,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    prompt: { color: color["--color-green"], marginRight: 4 },
    pipe: { paddingInline: 4, color: color["--color-border-strong"] },
    opt: {
      paddingBlock: 2,
      paddingInline: 6,
      borderRadius: 4,
      cursor: "pointer",
      color: { default: color["--color-muted"], ":hover": color["--color-fg"] },
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
      },
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
    optOn: {
      color: color["--color-fg"],
      backgroundColor: color["--color-card"],
    },
    count: { marginLeft: "auto" },
    qed: {
      display: "block",
      width: "fit-content",
      marginTop: 24,
      marginLeft: "auto",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-link"],
      },
    },
    tick: { color: color["--color-green"], marginRight: 4 },
    grid: {
      display: "grid",
      gridTemplateColumns: {
        default: "1fr",
        "@media (min-width: 600px)": "1fr 1fr",
      },
      gap: 14,
      marginTop: 14,
    },
    card: {
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      borderRadius: 10,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border"],
        ":hover": color["--color-border-strong"],
      },
      backgroundColor: color["--color-card"],
      transform: { default: null, ":hover": "translateY(-2px)" },
      transition: "border-color 150ms ease, transform 250ms ease",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 2,
    },
    body: { padding: 14 },
    head: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 8,
    },
    name: {
      fontWeight: 500,
      color: {
        default: color["--color-fg"],
        [stylex.when.ancestor(":hover")]: color["--color-link"],
      },
      transition: "color 150ms ease",
    },
    field: {
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      color: color["--color-subtle"],
    },
    blurb: {
      marginTop: 4,
      fontSize: "0.875rem",
      color: color["--color-muted"],
    },
    spec: {
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopStyle: "dashed",
      borderTopColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      lineHeight: 1.5,
      color: color["--color-subtle"],
    },
    empty: {
      marginTop: 28,
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
  });
</script>

<svelte:head>
  <title>lab · aster0</title>
  <meta
    name="description"
    content="Interactive notes on math, physics, and computing, each pairing a live simulation with references."
  />
</svelte:head>

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <a href="/" {...stylex.attrs(s.back)}>cd ~</a>
    <h1 {...stylex.attrs(s.title)}>lab</h1>
    <p {...stylex.attrs(s.intro)}>
      interactive notes on math, physics, and computing. each page pairs a live
      simulation with the ideas behind it and primary references.
    </p>
  </Reveal>

  <div role="toolbar" aria-label="sort and filter" {...stylex.attrs(s.bar)}>
    <span {...stylex.attrs(s.prompt)}>$</span>
    <button
      type="button"
      aria-pressed={!byYear}
      onclick={() => (byYear = false)}
      {...stylex.attrs(s.opt, !byYear && s.optOn)}>ls</button
    >
    <button
      type="button"
      aria-pressed={byYear}
      onclick={() => (byYear = true)}
      {...stylex.attrs(s.opt, byYear && s.optOn)}>ls -t</button
    >
    <span {...stylex.attrs(s.pipe)}>|</span>
    {#each GROUPS as g (g)}
      <button
        type="button"
        aria-pressed={group === g}
        onclick={() => (group = g)}
        {...stylex.attrs(s.opt, group === g && s.optOn)}
        >{g === "all" ? "*" : `grep ${g}`}</button
      >
    {/each}
    <span {...stylex.attrs(s.count)}
      >{done.size ? `${done.size}/` : ""}{labPages.length}
      {done.size ? "solved" : "notes"}</span
    >
  </div>

  <FindBar
    bind:value={q}
    placeholder="find in lab…"
    label="fuzzy find lab notes"
    matches={shown.length}
    total={scoped.length}
    onenter={() => shown[0] && goto(shown[0].href)}
  />

  {#if shown.length}
    <div {...stylex.attrs(s.grid)}>
      {#each shown as p, i (p.href)}
        <Reveal step={i + 1}>
          <a href={p.href} {...stylex.attrs(stylex.defaultMarker(), s.card)}>
            <Preview kind={p.glyph} />
            <div {...stylex.attrs(s.body)}>
              <div {...stylex.attrs(s.head)}>
                <span {...stylex.attrs(s.name)}>{p.title}</span>
                <span {...stylex.attrs(s.field)}
                  >{#if done.has(p.href)}<span
                      title="challenge solved"
                      {...stylex.attrs(s.tick)}>✓</span
                    >
                  {/if}{p.field} · {yearText(p.year)}</span
                >
              </div>
              <p {...stylex.attrs(s.blurb)}>{p.blurb}</p>
              <p {...stylex.attrs(s.spec)}>{p.spec}</p>
            </div>
          </a>
        </Reveal>
      {/each}
    </div>
  {:else}
    <p {...stylex.attrs(s.empty)}>nothing matches "{q.trim()}". ∅</p>
  {/if}

  <a href={pick} title="open a random note" {...stylex.attrs(s.qed)}>∎</a>
  <Reveal step={labPages.length + 1}><Footer /></Reveal>
</main>

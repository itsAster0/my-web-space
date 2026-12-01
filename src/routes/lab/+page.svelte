<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import Footer from "$lib/components/Footer.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import { labPages } from "$lib/lab";
  import Preview from "$lib/lab/Preview.svelte";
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
    grid: {
      display: "grid",
      gridTemplateColumns: {
        default: "1fr",
        "@media (min-width: 600px)": "1fr 1fr",
      },
      gap: 14,
      marginTop: 36,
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
    learn: {
      marginTop: 10,
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      lineHeight: 1.5,
      color: color["--color-subtle"],
    },
  });
</script>

<svelte:head>
  <title>lab · aster0</title>
  <meta
    name="description"
    content="Interactive notes on math, physics, and computing, each with a live demo and sources."
  />
</svelte:head>

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <a href="/" {...stylex.attrs(s.back)}>cd ~</a>
    <h1 {...stylex.attrs(s.title)}>lab</h1>
    <p {...stylex.attrs(s.intro)}>
      interactive notes on math, physics, and computing. each page puts a live
      demo first, then explains what happened and links the sources.
    </p>
  </Reveal>

  <div {...stylex.attrs(s.grid)}>
    {#each labPages as p, i (p.href)}
      <Reveal step={i + 1}>
        <a href={p.href} {...stylex.attrs(stylex.defaultMarker(), s.card)}>
          <Preview kind={p.glyph} />
          <div {...stylex.attrs(s.body)}>
            <div {...stylex.attrs(s.head)}>
              <span {...stylex.attrs(s.name)}>{p.title}</span>
              <span {...stylex.attrs(s.field)}>{p.field}</span>
            </div>
            <p {...stylex.attrs(s.blurb)}>{p.blurb}</p>
            <p {...stylex.attrs(s.learn)}>you'll learn: {p.learn}</p>
          </div>
        </a>
      </Reveal>
    {/each}
  </div>

  <Reveal step={labPages.length + 1}><Footer /></Reveal>
</main>

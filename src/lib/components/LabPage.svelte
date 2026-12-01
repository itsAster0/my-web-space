<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import { color, font } from "$lib/tokens.stylex";
  import Footer from "./Footer.svelte";
  import Meta from "./Meta.svelte";
  import { page } from "$app/state";
  import { labPages } from "$lib/lab";
  import Reveal from "./Reveal.svelte";

  type Ref = { label: string; href: string };

  let {
    title,
    lede,
    refs,
    demo,
    children,
  }: {
    title: string;
    lede: string;
    refs: Ref[];
    demo?: Snippet;
    children: Snippet;
  } = $props();

  // The lab reads as a series: link the notes before and after this one.
  const at = $derived(labPages.findIndex((p) => p.href === page.url.pathname));
  const prev = $derived(at > 0 ? labPages[at - 1] : null);
  const next = $derived(
    at >= 0 && at < labPages.length - 1 ? labPages[at + 1] : null,
  );

  const s = stylex.create({
    page: {
      maxWidth: "36rem",
      marginInline: "auto",
      paddingTop: { default: 48, "@media (min-width: 640px)": 96 },
      paddingBottom: 40,
      paddingInline: 16,
      fontSize: "0.9375rem",
      lineHeight: 1.65,
    },
    nav: {
      display: "flex",
      gap: 16,
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
    },
    navLink: {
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
    lede: { marginTop: 8, color: color["--color-muted"] },
    demo: { marginTop: 28 },
    body: { marginTop: 32 },
    refsHead: {
      marginTop: 48,
      marginBottom: 8,
      fontSize: "0.875rem",
      color: color["--color-muted"],
    },
    refs: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      fontSize: "0.875rem",
      listStyleType: "decimal",
      paddingLeft: 20,
      color: color["--color-subtle"],
    },
    pager: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: 12,
      marginTop: 40,
    },
    pageLink: {
      display: "flex",
      flexDirection: "column",
      gap: 2,
      padding: 12,
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border"],
        ":hover": color["--color-border-strong"],
      },
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
      },
      transition: "background-color 150ms ease, border-color 150ms ease",
    },
    pageNext: { gridColumn: 2, textAlign: "right" },
    pageDir: {
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    pageTitle: { fontSize: "0.875rem", color: color["--color-fg"] },
    ref: {
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
      textDecorationLine: "underline",
      textDecorationColor: color["--color-border-strong"],
      textUnderlineOffset: 3,
    },
  });
</script>

<Meta
  title="{title.toLowerCase()} · aster0"
  description={lede}
  type="article"
/>

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <nav {...stylex.attrs(s.nav)}>
      <a href="/" {...stylex.attrs(s.navLink)}>cd ~</a>
      <a href="/lab" {...stylex.attrs(s.navLink)}>ls /lab</a>
    </nav>
    <h1 {...stylex.attrs(s.title)}>{title}</h1>
    <p {...stylex.attrs(s.lede)}>{lede}</p>
  </Reveal>

  {#if demo}
    <Reveal step={1}>
      <div {...stylex.attrs(s.demo)}>{@render demo()}</div>
    </Reveal>
  {/if}

  <Reveal step={2}>
    <div {...stylex.attrs(s.body)}>
      <div class="prose">{@render children()}</div>
    </div>

    <h2 {...stylex.attrs(s.refsHead)}>references</h2>
    <ol {...stylex.attrs(s.refs)}>
      {#each refs as ref (ref.href)}
        <li>
          <a
            href={ref.href}
            target="_blank"
            rel="noreferrer"
            {...stylex.attrs(s.ref)}>{ref.label}</a
          >
        </li>
      {/each}
    </ol>

    {#if prev || next}
      <nav aria-label="more notes" {...stylex.attrs(s.pager)}>
        {#if prev}
          <a href={prev.href} {...stylex.attrs(s.pageLink)}>
            <span {...stylex.attrs(s.pageDir)}>‹ prev</span>
            <span {...stylex.attrs(s.pageTitle)}>{prev.title}</span>
          </a>
        {/if}
        {#if next}
          <a href={next.href} {...stylex.attrs(s.pageLink, s.pageNext)}>
            <span {...stylex.attrs(s.pageDir)}>next ›</span>
            <span {...stylex.attrs(s.pageTitle)}>{next.title}</span>
          </a>
        {/if}
      </nav>
    {/if}
  </Reveal>

  <Footer />
</main>

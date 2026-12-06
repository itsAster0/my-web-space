<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color } from "$lib/tokens.stylex";
  import logo from "$lib/assets/icon.webp";
  import Attractor from "$lib/components/Attractor.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import Meta from "$lib/components/Meta.svelte";
  import Reveal from "$lib/components/Reveal.svelte";
  import Row from "$lib/components/Row.svelte";
  import Section from "$lib/components/Section.svelte";
  import SocialInfo from "$lib/components/socialInfo.svelte";
  import { byline } from "$lib/reading";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const reading = $derived(data.bookmarks);

  const s = stylex.create({
    page: {
      position: "relative",
      maxWidth: { default: "30rem", "@media (min-width: 1024px)": "36rem" },
      marginInline: "auto",
      paddingTop: { default: 64, "@media (min-width: 640px)": 112 },
      paddingBottom: 40,
      paddingInline: 16,
      fontSize: "0.9375rem",
      lineHeight: 1.65,
    },
    logoLink: {
      display: "inline-block",
      borderRadius: "50%",
      transform: { default: null, ":hover": "rotate(-20deg) scale(1.06)" },
      transition: "transform 500ms cubic-bezier(0.16, 1, 0.3, 1)",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 3,
    },
    logo: { width: 40, height: 40, borderRadius: "50%", objectFit: "cover" },
    lead: { marginTop: 28, color: color["--color-fg"] },
    name: { fontWeight: 600 },
    bio: {
      marginTop: 18,
      color: color["--color-muted"],
      display: "flex",
      flexDirection: "column",
      gap: 12,
    },
    link: {
      color: color["--color-fg"],
      textDecorationLine: "underline",
      textDecorationColor: {
        default: color["--color-border-strong"],
        ":hover": color["--color-link"],
      },
      textUnderlineOffset: 3,
      transition: "text-decoration-color 150ms ease",
    },
    socials: { marginTop: 24, marginLeft: -4 },
    appIcon: { width: 36, height: 36, borderRadius: 9 },
    all: {
      display: "inline-block",
      marginTop: 14,
      fontSize: "0.8125rem",
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
    },
  });
</script>

<Meta
  title="aster0"
  description="aster0 is a cs student building small systems from scratch."
/>

<Attractor />

<main {...stylex.attrs(s.page)}>
  <Reveal step={0}>
    <a
      href="/lab/mandelbrot"
      aria-label="Mandelbrot set"
      title="z ↦ z² + c"
      {...stylex.attrs(s.logoLink)}
    >
      <img src={logo} alt="" width="40" height="40" {...stylex.attrs(s.logo)} />
    </a>
  </Reveal>

  <Reveal step={1}>
    <p {...stylex.attrs(s.lead)}>
      <span {...stylex.attrs(s.name)}>aster0</span> is a cs student building small
      systems from scratch.
    </p>
  </Reveal>

  <Reveal step={2}>
    <div {...stylex.attrs(s.bio)}>
      <p>
        i learn how software works by writing the layer underneath myself. doing
        it by hand shows me every gap in what i know.
      </p>
      <p>
        i publish my projects here. i
        <a href="/blogs" {...stylex.attrs(s.link)}>write</a> about how they work
        and where they break, and keep a list of what i'm
        <a href="/reading" {...stylex.attrs(s.link)}>reading</a>.
      </p>
    </div>
  </Reveal>

  <Reveal step={3}>
    <div {...stylex.attrs(s.socials)}><SocialInfo /></div>
  </Reveal>

  <Reveal step={4}>
    <Section label="major / popular projects in use" index={1}>
      <Row
        href="/vitapmate"
        title="Vitap Mate"
        subtitle="VTOP for VIT-AP students, in one app"
        meta="Android"
        pill
      >
        {#snippet icon()}<img
            src="/vitapmate/icon.png"
            alt=""
            width="36"
            height="36"
            {...stylex.attrs(s.appIcon)}
          />{/snippet}
      </Row>
    </Section>
  </Reveal>

  {#if data.posts.length}
    <Reveal step={5}>
      <Section label="writing" index={2}>
        {#each data.posts as post (post.href)}
          <Row href={post.href} title={post.title} meta={post.date} />
        {/each}
        <a href="/blogs" {...stylex.attrs(s.all)}>all posts →</a>
      </Section>
    </Reveal>
  {/if}

  {#if reading.length}
    <Reveal step={6}>
      <Section label="reading" index={data.posts.length ? 3 : 2}>
        {#each reading as b (b.href)}
          <Row href={b.href} title={b.title} subtitle={byline(b)} />
        {/each}
        <a href="/reading" {...stylex.attrs(s.all)}>all reading →</a>
      </Section>
    </Reveal>
  {/if}

  <Reveal step={7}>
    <Footer />
  </Reveal>
</main>

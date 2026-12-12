<script lang="ts">
  import SocialInfo from "./socialInfo.svelte";
  import Footer from "./Footer.svelte";
  import Meta from "./Meta.svelte";
  import { page } from "$app/state";
  import { getPosts } from "$lib/posts";
  import logo from "$lib/assets/icon.webp";
  import { afterNavigate } from "$app/navigation";
  import { tick } from "svelte";
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";

  const MD = "@media (min-width: 768px)";
  const s = stylex.create({
    page: {
      minHeight: "100vh",
      padding: { default: "24px 16px", [MD]: "24px 32px" },
    },
    columns: {
      display: "flex",
      flexDirection: { default: "column", [MD]: "row" },
      gap: 40,
      maxWidth: "72rem",
      marginInline: "auto",
    },
    aside: {
      flexShrink: 0,
      position: { default: null, [MD]: "sticky" },
      top: { default: null, [MD]: 24 },
      height: { default: null, [MD]: "fit-content" },
      width: { default: null, [MD]: "14rem" },
    },
    brand: {
      display: "flex",
      alignItems: "center",
      justifyContent: { default: "center", [MD]: "flex-start" },
      gap: 10,
      fontWeight: 600,
      color: { default: color["--color-fg"], ":hover": color["--color-link"] },
    },
    logo: { width: 28, height: 28, borderRadius: "50%", objectFit: "cover" },
    back: {
      display: "block",
      marginTop: 16,
      textAlign: { default: "center", [MD]: "left" },
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-link"],
      },
    },
    socials: {
      marginTop: 20,
      display: "flex",
      justifyContent: { default: "center", [MD]: "flex-start" },
    },
    toc: { display: { default: "none", [MD]: "block" }, marginTop: 32 },
    tocTitle: {
      marginBottom: 12,
      fontSize: "0.8125rem",
      color: color["--color-muted"],
    },
    tocList: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      fontSize: "0.875rem",
    },
    indent3: { marginLeft: 12 },
    indent4: { marginLeft: 24 },
    indentDeep: { marginLeft: 32 },
    tocLink: {
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-link"],
      },
    },
    tocLinkTop: {
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
    },
    main: { minWidth: 0, flexGrow: 1 },
    content: { maxWidth: "48rem" },
  });
  let { children } = $props();
  const post = $derived(getPosts().find((p) => p.href === page.url.pathname));
  let contentEl: HTMLElement;
  let toc: {
    id: string;
    label: string;
    level: number;
  }[] = $state([]);
  function buildToc() {
    if (!contentEl) return;

    const headings = contentEl.querySelectorAll<HTMLElement>(
      'h1[id^="toc:"], h2[id^="toc:"], h3[id^="toc:"], h4[id^="toc:"], h5[id^="toc:"], h6[id^="toc:"]',
    );

    toc = Array.from(headings).map((heading) => {
      return {
        id: heading.id,
        label: heading.textContent?.trim(),
        level: Number(heading.tagName.slice(1)),
      };
    });
  }
  afterNavigate(async () => {
    await tick();
    buildToc();
  });
</script>

<Meta
  title={post ? `${post.title} · aster0` : "writing · aster0"}
  description={post?.description ?? "Notes on aster0's projects and thoughts."}
  type="article"
/>

<header {...stylex.attrs(s.page)}>
  <div {...stylex.attrs(s.columns)}>
    <div {...stylex.attrs(s.aside)}>
      <nav>
        <a href="/" {...stylex.attrs(s.brand)}>
          <img
            src={logo}
            alt=""
            title="z ↦ z² + c"
            width="28"
            height="28"
            {...stylex.attrs(s.logo)}
          />
          aster0
        </a>
        <a href="/blogs" {...stylex.attrs(s.back)}>cd ../writing</a>

        <div {...stylex.attrs(s.socials)}>
          <SocialInfo />
        </div>
      </nav>
      {#if toc.length > 0}
        <div {...stylex.attrs(s.toc)}>
          <p {...stylex.attrs(s.tocTitle)}>on this page</p>

          <ul {...stylex.attrs(s.tocList)}>
            {#each toc as item}
              <li
                {...stylex.attrs(
                  item.level === 3 && s.indent3,
                  item.level === 4 && s.indent4,
                  item.level > 4 && s.indentDeep,
                )}
              >
                <a
                  href={`#${item.id}`}
                  {...stylex.attrs(item.level === 1 ? s.tocLinkTop : s.tocLink)}
                >
                  {item.label}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>

    <main bind:this={contentEl} {...stylex.attrs(s.main)}>
      <div {...stylex.attrs(s.content)}>
        {@render children()}
        <Footer />
      </div>
    </main>
  </div>
</header>

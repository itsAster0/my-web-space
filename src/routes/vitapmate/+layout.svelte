<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { page } from "$app/state";
  import { color } from "$lib/tokens.stylex";
  import { ui } from "$lib/vitapmate/ui";

  let { children } = $props();
  const home = $derived(page.url.pathname.replace(/\/$/, "") === "/vitapmate");

  const s = stylex.create({
    shell: {
      maxWidth: "64rem",
      marginInline: "auto",
      paddingInline: 16,
      fontSize: "0.9375rem",
      lineHeight: 1.65,
      overflowWrap: "break-word",
    },
    nav: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
      paddingBlock: 20,
      fontSize: "0.875rem",
    },
    crumbs: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 },
    home: {
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
    },
    sep: { color: color["--color-subtle"] },
    brand: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      color: color["--color-fg"],
      fontWeight: 600,
      whiteSpace: "nowrap",
    },
    icon: { borderRadius: 6 },
    navLink: {
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
      whiteSpace: "nowrap",
    },
    footer: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      marginTop: 72,
      paddingTop: 20,
      paddingBottom: 40,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
    footLink: {
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
    },
  });
</script>

<svelte:head>
  <link rel="icon" href="/vitapmate/icon.png" />
  <meta name="theme-color" content="#0d1117" />
</svelte:head>

<div {...stylex.attrs(s.shell)}>
  <nav {...stylex.attrs(s.nav)}>
    <div {...stylex.attrs(s.crumbs)}>
      <a href="/" {...stylex.attrs(s.home, ui.focus)}>aster0</a>
      <span aria-hidden="true" {...stylex.attrs(s.sep)}>/</span>
      <a href="/vitapmate" {...stylex.attrs(s.brand, ui.focus)}>
        <img
          src="/vitapmate/icon.png"
          alt=""
          width="20"
          height="20"
          {...stylex.attrs(s.icon)}
        />
        Vitap Mate
      </a>
    </div>
    {#if home}
      <a href="/vitapmate/privacy" {...stylex.attrs(s.navLink, ui.focus)}
        >Privacy</a
      >
    {:else}
      <a href="/vitapmate" {...stylex.attrs(s.navLink, ui.focus)}
        >About the app</a
      >
    {/if}
  </nav>

  <main>{@render children()}</main>

  <footer {...stylex.attrs(s.footer)}>
    <p>
      Unofficial app made by a student for students. Not affiliated with or
      endorsed by VIT-AP University.
    </p>
    <p>
      © 2026 Aster0 ·
      <a href="/vitapmate/privacy" {...stylex.attrs(s.footLink, ui.focus)}
        >Privacy policy</a
      >
      ·
      <a
        href="https://github.com/itsAster0/vitap-mate"
        rel="noopener"
        {...stylex.attrs(s.footLink, ui.focus)}>Source code</a
      >
    </p>
  </footer>
</div>

<script lang="ts" module>
  // Module scope survives client-side navigation, so the greeting prints once per visit.
  let greeted = false;
</script>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { quotes } from "$lib/quotes";
  import { color, font } from "$lib/tokens.stylex";
  import Life from "./Life.svelte";

  // The prerendered page always starts on Feynman; the browser then picks one at random.
  let i = $state(0);
  const q = $derived(quotes[i]);

  // Click the year to read it in another base.
  const YEAR = 2026;
  const radix = [
    YEAR.toString(10),
    `0x${YEAR.toString(16)}`,
    `0o${YEAR.toString(8)}`,
    `0b${YEAR.toString(2)}`,
  ];
  let r = $state(0);

  onMount(() => {
    i = Math.floor(Math.random() * quotes.length);
    if (!greeted) {
      greeted = true;
      console.log(
        "%chello.%c\ntry ls /lab for the interactive notes\npress ⌘K or / for the command palette\nsource: github.com/itsAster0/my-web-space\ntry ↑ ↑ ↓ ↓ ← → ← → b a",
        "font-weight:bold;font-size:14px",
        "",
      );
    }
  });

  const s = stylex.create({
    footer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 8,
      marginTop: 72,
      paddingTop: 20,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
    line: { display: "flex", alignItems: "center", gap: 10 },
    plain: {
      textAlign: "start",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-muted"],
      },
      cursor: "pointer",
      fontVariantNumeric: "tabular-nums",
      transition: "color 150ms ease",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 2,
      borderRadius: 2,
    },
    mono: { fontFamily: font["--font-mono"], fontSize: "0.75rem" },
    glider: {
      display: "block",
      width: 12,
      height: 12,
      fill: {
        default: color["--color-subtle"],
        ":hover": color["--color-green"],
      },
      transition: "fill 150ms ease",
    },
    quote: { maxWidth: "24rem", fontStyle: "italic" },
    who: {
      fontStyle: "normal",
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-link"],
      },
    },
  });
</script>

<footer {...stylex.attrs(s.footer)}>
  <span {...stylex.attrs(s.line)}>
    <span>
      ©
      <button
        type="button"
        title="change base"
        onclick={() => (r = (r + 1) % radix.length)}
        {...stylex.attrs(s.plain, r > 0 && s.mono)}>{radix[r]}</button
      >
      {#if r > 0}
        <a
          href="/lab/float?v={YEAR}"
          title="see the 64 bits for {YEAR}"
          {...stylex.attrs(s.who, s.mono)}>(bits ↗)</a
        >
      {/if}
      aster0
    </span>
    <button
      type="button"
      title="command palette"
      onclick={() => dispatchEvent(new Event("palette:open"))}
      {...stylex.attrs(s.plain, s.mono)}>⌘K</button
    >
    <a
      href="/lab/life"
      aria-label="Game of Life"
      title="B3/S23"
      {...stylex.attrs(s.plain)}
    >
      <!-- A glider, the smallest spaceship in Conway's Game of Life. -->
      <svg viewBox="0 0 3 3" aria-hidden="true" {...stylex.attrs(s.glider)}>
        <rect x="1" y="0" width="0.8" height="0.8" />
        <rect x="2" y="1" width="0.8" height="0.8" />
        <rect x="0" y="2" width="0.8" height="0.8" />
        <rect x="1" y="2" width="0.8" height="0.8" />
        <rect x="2" y="2" width="0.8" height="0.8" />
      </svg>
    </a>
  </span>
  <p {...stylex.attrs(s.quote)}>
    <button
      type="button"
      title="next quote"
      onclick={() => (i = (i + 1) % quotes.length)}
      {...stylex.attrs(s.plain)}
    >
      “{q.text}”
    </button>
    —
    <a href={q.link} rel="noopener" target="_blank" {...stylex.attrs(s.who)}
      >{q.who}</a
    >
  </p>
</footer>
<Life />

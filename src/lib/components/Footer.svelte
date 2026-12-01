<script lang="ts" module>
  // Module scope survives client-side navigation, so the greeting prints once per visit.
  let greeted = false;
</script>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { quotes } from "$lib/quotes";
  import { spacetime } from "$lib/lab/ca";
  import { huffman } from "$lib/lab/huffman";
  import { det, eig } from "$lib/lab/matrix";
  import { factorString } from "$lib/lab/primes";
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
    factorString(YEAR) === "prime" ? `${YEAR} ∈ ℙ` : `${factorString(YEAR)}`,
  ];
  const FACTORS = radix.length - 1;
  let r = $state(0);
  // 3:14, morning or afternoon.
  let piTime = $state(false);

  onMount(() => {
    i = Math.floor(Math.random() * quotes.length);
    const tick = () => {
      const d = new Date();
      piTime = d.getHours() % 12 === 3 && d.getMinutes() === 14;
    };
    tick();
    const clock = setInterval(tick, 20_000);
    if (!greeted) {
      greeted = true;
      // Rule 30 from a single cell, drawn in the console.
      const seed = new Uint8Array(41);
      seed[20] = 1;
      const art = spacetime(seed, 30, 16)
        .map((row) => [...row].map((c) => (c ? "█" : " ")).join(""))
        .join("\n");
      console.log(
        `%chello.%c\n${art}\n↑ rule 30, /lab/automata\n\nls /lab for interactive notes\n⌘K or / opens the command palette\nsource: github.com/itsAster0/my-web-space\ntry ↑ ↑ ↓ ↓ ← → ← → b a\ntype lab here for a small REPL`,
        "font-weight:bold;font-size:14px",
        "font-family:monospace;line-height:1",
      );
      // A tiny REPL for people who open the console.
      Object.assign(window, {
        lab: {
          factor: (n: number) => `${n} = ${factorString(n)} · /lab/primes`,
          pi: (n = 1e6) => {
            let h = 0;
            for (let k = 0; k < n; k++)
              h += Math.random() ** 2 + Math.random() ** 2 <= 1 ? 1 : 0;
            return `π ≈ ${(4 * h) / n} from ${n.toLocaleString("en")} darts · /lab/montecarlo`;
          },
          det: (a: number, b: number, c: number, d: number) => {
            const e = eig([a, b, c, d]);
            return `det = ${det([a, b, c, d])}, λ = ${e.real ? e.values.join(", ") : `${e.re} ± ${e.im}i`} · /lab/matrix`;
          },
          huffman: (t: string) => {
            const h = huffman(t);
            return `${h.bits} Huffman bits, ${8 * h.total} ASCII, H = ${h.entropy.toFixed(3)} bits/char · /lab/huffman`;
          },
          help: () =>
            "lab.factor(n) · lab.pi(n) · lab.det(a, b, c, d) · lab.huffman(text)",
        },
      });
    }
    return () => clearInterval(clock);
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
      {#if r === FACTORS}
        <a
          href="/lab/primes"
          title="prime factorisation"
          {...stylex.attrs(s.who, s.mono)}>primes ↗</a
        >
      {:else if r > 0}
        <a
          href="/lab/float?v={YEAR}"
          title="inspect the 64-bit float for {YEAR}"
          {...stylex.attrs(s.who, s.mono)}>bits ↗</a
        >
      {/if}
      {#if piTime}
        <a href="/lab/montecarlo" title="3:14" {...stylex.attrs(s.who, s.mono)}
          >π o'clock</a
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
    {#if q.lab}
      <a href={q.lab} title="related lab note" {...stylex.attrs(s.who, s.mono)}
        >↳ {q.lab}</a
      >
    {/if}
  </p>
</footer>
<Life />

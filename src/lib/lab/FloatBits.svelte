<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import { query, setQuery } from "./url";
  import {
    bitMeaning,
    exactDecimal,
    fields,
    fromBits,
    nextFloat,
    toBits,
    toHex,
    ulp,
  } from "./float";

  const PRESETS = [
    "0.1",
    "0.1 + 0.2",
    "0.3",
    "1",
    "-2.5",
    "9007199254740991",
    "9007199254740993",
    "5e-324",
    "1e308 * 10",
    "-0",
    "0 / 0",
  ];

  let input = $state("0.1");

  /** A number, or two numbers joined by + - * /. */
  function evaluate(text: string): number | null {
    const t = text.trim();
    if (/^[-+]?(Infinity|NaN)$/.test(t)) return Number(t);
    if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return Number(t);
    const m = /^(.+?)\s([-+*/])\s(.+)$/.exec(t);
    if (!m) return null;
    const [a, b] = [evaluate(m[1]), evaluate(m[3])];
    if (a === null || b === null) return null;
    return { "+": a + b, "-": a - b, "*": a * b, "/": a / b }[m[2]]!;
  }

  const value = $derived(evaluate(input));

  // ?v=2026 opens with that value; the box writes back so links stay shareable.
  let ready = $state(false);
  onMount(() => {
    const v = query().get("v");
    if (v && evaluate(v) !== null) input = v;
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready) setQuery({ v: input === "0.1" ? null : input });
  });
  const bits = $derived(value === null ? [] : toBits(value));
  const f = $derived(value === null ? null : fields(value));
  const stored = $derived(value === null ? "" : exactDecimal(value));
  const shown = $derived(
    value === null ? "" : Object.is(value, -0) ? "-0" : String(value),
  );
  // The aha: what you typed is not what got stored.
  const differs = $derived(stored !== shown);

  const show = (v: number) => (input = Object.is(v, -0) ? "-0" : String(v));

  function flip(i: number) {
    const next = bits.slice();
    next[i] ^= 1;
    show(fromBits(next));
  }

  let hover: number | null = $state(null);
  // Pin one value, then every bit that differs from it gets outlined.
  let pinned: number[] | null = $state(null);
  let pinnedText = $state("");
  const diff = $derived(
    pinned ? bits.filter((b, i) => b !== pinned![i]).length : 0,
  );
  const hex = $derived(value === null ? "" : toHex(value));

  const kind = (i: number) => (i === 0 ? "sign" : i < 12 ? "exp" : "frac");

  const s = stylex.create({
    input: {
      display: "block",
      width: "100%",
      height: 40,
      paddingInline: 12,
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border-strong"],
        ":focus": color["--color-primary"],
      },
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.9375rem",
      color: color["--color-fg"],
      outlineStyle: "none",
    },
    presets: { display: "flex", flexWrap: "wrap", gap: 2, marginTop: 8 },
    bits: {
      display: "grid",
      gridTemplateColumns: "repeat(32, 1fr)",
      gap: 2,
      marginTop: 16,
    },
    bit: {
      aspectRatio: "1 / 1.6",
      position: "relative",
      borderRadius: 2,
      fontFamily: font["--font-mono"],
      fontSize: "0.625rem",
      cursor: "pointer",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      opacity: { default: 1, ":hover": 0.8 },
    },
    sign0: { backgroundColor: "#3d2a10", color: "#d29922" },
    sign1: { backgroundColor: "#d29922", color: "#0d1117" },
    exp0: { backgroundColor: "#2a2140", color: "#a371f7" },
    exp1: { backgroundColor: "#a371f7", color: "#0d1117" },
    frac0: { backgroundColor: "#152238", color: "#4493f8" },
    frac1: { backgroundColor: "#4493f8", color: "#0d1117" },
    changed: { boxShadow: "inset 0 0 0 2px #ff7b72" },
    tools: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 2,
      marginTop: 8,
    },
    sep: { paddingInline: 4, color: color["--color-border-strong"] },
    code: { color: color["--color-code"] },
    legend: {
      display: "flex",
      flexWrap: "wrap",
      gap: 14,
      marginTop: 8,
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      color: color["--color-subtle"],
    },
    sign: { color: color["--color-orange"] },
    exp: { color: color["--color-purple"] },
    frac: { color: color["--color-link"] },
    panel: {
      marginTop: 14,
      padding: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      lineHeight: 1.8,
      color: color["--color-muted"],
      overflowWrap: "anywhere",
    },
    key: {
      color: color["--color-subtle"],
      display: "inline-block",
      minWidth: "9ch",
    },
    fg: { color: color["--color-fg"] },
    bad: { color: color["--color-orange"] },
  });
</script>

<input
  bind:value={input}
  aria-label="a number, or two numbers with + - * /"
  spellcheck="false"
  autocomplete="off"
  {...stylex.attrs(s.input)}
/>
<div {...stylex.attrs(s.tools)}>
  {#if value !== null}
    <Btn title="previous double" onclick={() => show(nextFloat(value, -1))}
      >‹ −1 ulp</Btn
    >
    <Btn title="next double" onclick={() => show(nextFloat(value, 1))}
      >+1 ulp ›</Btn
    >
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn title="flip the sign bit" onclick={() => show(-value)}>±</Btn>
    <Btn onclick={() => show(value * 2)}>×2</Btn>
    <Btn onclick={() => show(value / 2)}>÷2</Btn>
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn
      pressed={pinned !== null}
      title="pin this value and outline every bit that changes"
      onclick={() => {
        pinned = pinned ? null : bits.slice();
        pinnedText = input;
      }}>{pinned ? "unpin" : "pin"}</Btn
    >
  {/if}
</div>
<div {...stylex.attrs(s.presets)}>
  {#each PRESETS as p (p)}
    <Btn pressed={input === p} onclick={() => (input = p)}>{p}</Btn>
  {/each}
</div>

{#if value === null || !f}
  <p {...stylex.attrs(s.panel, s.bad)}>
    type a number, or two numbers separated by spaces and +, -, *, or /
  </p>
{:else}
  <div role="group" aria-label="the 64 bits" {...stylex.attrs(s.bits)}>
    {#each bits as b, i (i)}
      {@const k = kind(i)}
      <button
        type="button"
        aria-label="bit {i}, {k}, {b}"
        title={k === "sign"
          ? "sign"
          : k === "exp"
            ? `exponent bit ${11 - i}`
            : `fraction bit ${63 - i}`}
        onclick={() => flip(i)}
        onmouseenter={() => (hover = i)}
        onmouseleave={() => (hover = null)}
        onfocus={() => (hover = i)}
        onblur={() => (hover = null)}
        {...stylex.attrs(
          s.bit,
          k === "sign" && (b ? s.sign1 : s.sign0),
          k === "exp" && (b ? s.exp1 : s.exp0),
          k === "frac" && (b ? s.frac1 : s.frac0),
          pinned !== null && pinned[i] !== b && s.changed,
        )}>{b}</button
      >
    {/each}
  </div>
  <div {...stylex.attrs(s.legend)}>
    <span {...stylex.attrs(s.sign)}>■ sign · 1 bit</span>
    <span {...stylex.attrs(s.exp)}>■ exponent · 11 bits</span>
    <span {...stylex.attrs(s.frac)}>■ fraction · 52 bits</span>
    <span
      >{hover === null
        ? "click any bit to flip it, or hover to see its value"
        : bitMeaning(value, hover)}</span
    >
  </div>

  <div aria-live="polite" {...stylex.attrs(s.panel)}>
    <div>
      <span {...stylex.attrs(s.key)}>you see</span>
      <span {...stylex.attrs(s.fg)}>{shown}</span>
    </div>
    <div>
      <span {...stylex.attrs(s.key)}>hex</span>0x{hex}
    </div>
    {#if pinned}
      <div>
        <span {...stylex.attrs(s.key)}>vs pin</span><span
          {...stylex.attrs(s.code)}
          >{diff} bit{diff === 1 ? "" : "s"} differ from {pinnedText}</span
        >
      </div>
    {/if}
    <div>
      <span {...stylex.attrs(s.key)}>stored</span>
      <span {...stylex.attrs(differs && s.bad)}>{stored}</span>
    </div>
    {#if f.exponent === 2047}
      <div>
        <span {...stylex.attrs(s.key)}>meaning</span>exponent is all ones,
        meaning {f.fraction === 0n ? "infinity" : "not a number"}
      </div>
    {:else}
      <div>
        <span {...stylex.attrs(s.key)}>formula</span>
        <span {...stylex.attrs(s.sign)}>(−1)^{f.sign}</span> ×
        <span {...stylex.attrs(s.frac)}
          >{f.exponent === 0 ? "0" : "1"}.fraction</span
        >
        × 2^<span {...stylex.attrs(s.exp)}
          >({f.exponent === 0 ? 1 : f.exponent} − 1023 = {(f.exponent === 0
            ? 1
            : f.exponent) - 1023})</span
        >{f.exponent === 0 ? ", subnormal" : ""}
      </div>
      <div>
        <span {...stylex.attrs(s.key)}>next gap</span>{ulp(value)}, distance to
        the next double
      </div>
    {/if}
  </div>
{/if}

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { Spring } from "svelte/motion";
  import { color, font } from "$lib/tokens.stylex";
  import { scallop } from "./inview";
  import { ui } from "./ui";

  // A sample course: 42 of 53 classes attended.
  const BASE_ATTENDED = 42;
  const BASE_TOTAL = 53;
  const MIN = 0.75;

  let skipped = $state(0);
  let attended = $state(0);

  const a = $derived(BASE_ATTENDED + attended);
  const t = $derived(BASE_TOTAL + attended + skipped);
  const pct = $derived((a / t) * 100);
  const canMiss = $derived(Math.max(0, Math.floor(a / MIN - t)));
  const mustAttend = $derived(
    Math.max(0, Math.ceil((MIN * t - a) / (1 - MIN))),
  );
  const level = $derived(pct >= 80 ? "safe" : pct >= 75 ? "warn" : "danger");

  const shown = new Spring((BASE_ATTENDED / BASE_TOTAL) * 100, {
    stiffness: 0.12,
    damping: 0.5,
  });
  const turn = new Spring(0, { stiffness: 0.08, damping: 0.4 });
  $effect(() => {
    shown.target = pct;
    turn.target = (skipped - attended) * 40;
  });

  const cookie = scallop(9, 0.07);

  const s = stylex.create({
    calc: {
      display: "grid",
      gap: { default: 28, "@media (min-width: 56rem)": 56 },
      gridTemplateColumns: {
        default: "1fr",
        "@media (min-width: 56rem)": "minmax(0, 18rem) 1fr",
      },
      alignItems: "center",
    },
    dial: {
      position: "relative",
      width: "min(100%, 15rem)",
      aspectRatio: "1",
      marginInline: "auto",
    },
    svg: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      strokeWidth: 1,
      transition: "fill 0.5s, stroke 0.5s",
    },
    read: {
      position: "absolute",
      inset: 0,
      display: "grid",
      placeContent: "center",
      textAlign: "center",
      transition: "color 0.5s",
    },
    safe: {
      color: color["--color-green"],
      fill: `color-mix(in srgb, ${color["--color-green"]} 12%, ${color["--color-card"]})`,
      stroke: `color-mix(in srgb, ${color["--color-green"]} 45%, transparent)`,
    },
    warn: {
      color: color["--color-orange"],
      fill: `color-mix(in srgb, ${color["--color-orange"]} 12%, ${color["--color-card"]})`,
      stroke: `color-mix(in srgb, ${color["--color-orange"]} 45%, transparent)`,
    },
    danger: {
      color: color["--color-code"],
      fill: `color-mix(in srgb, ${color["--color-code"]} 12%, ${color["--color-card"]})`,
      stroke: `color-mix(in srgb, ${color["--color-code"]} 45%, transparent)`,
    },
    num: {
      fontFamily: font["--font-mono"],
      fontSize: "2.5rem",
      fontWeight: 600,
      letterSpacing: "-0.03em",
      lineHeight: 1,
      fontVariantNumeric: "tabular-nums",
    },
    unit: { fontSize: "0.5em" },
    course: {
      marginTop: 8,
      fontSize: "0.8125rem",
      color: color["--color-muted"],
    },
    classes: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "4px 8px",
      color: color["--color-muted"],
    },
    strong: {
      color: color["--color-fg"],
      fontWeight: 600,
      fontVariantNumeric: "tabular-nums",
    },
    verdict: {
      marginTop: 10,
      marginBottom: 20,
      minHeight: "2.8em",
      fontSize: "1.125rem",
      fontWeight: 500,
      lineHeight: 1.4,
      color: color["--color-fg"],
      textWrap: "balance",
    },
    hl: { color: color["--color-link"], fontWeight: 600 },
    controls: { display: "flex", flexWrap: "wrap", gap: 8 },
    disabled: {
      opacity: { default: 1, ":disabled": 0.45 },
      cursor: { default: "pointer", ":disabled": "default" },
    },
    fine: {
      marginTop: 18,
      maxWidth: "48ch",
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
  });
</script>

<div {...stylex.attrs(s.calc)}>
  <div aria-hidden="true" {...stylex.attrs(s.dial)}>
    <svg
      viewBox="-2 -2 104 104"
      style="transform: rotate({turn.current}deg)"
      {...stylex.attrs(s.svg, s[level])}
    >
      <path d={cookie} />
    </svg>
    <div {...stylex.attrs(s.read, s[level])}>
      <span {...stylex.attrs(s.num)}
        >{shown.current.toFixed(1)}<small {...stylex.attrs(s.unit)}>%</small
        ></span
      >
      <span {...stylex.attrs(s.course)}>Computer Networks</span>
    </div>
  </div>

  <div>
    <p {...stylex.attrs(s.classes)}>
      <span
        ><b {...stylex.attrs(s.strong)}>{a}</b> of
        <b {...stylex.attrs(s.strong)}>{t}</b> classes attended</span
      >
      <span {...stylex.attrs(ui.pill)}>Sample</span>
    </p>
    <p aria-live="polite" {...stylex.attrs(s.verdict)}>
      {#if pct >= MIN * 100}
        {#if canMiss === 0}
          At the line. Miss one more and you drop below 75%.
        {:else}
          You can miss <b {...stylex.attrs(s.hl)}>{canMiss}</b> more
          {canMiss === 1 ? "class" : "classes"} and stay at 75%.
        {/if}
      {:else}
        Below 75%. Attend <b {...stylex.attrs(s.hl)}>{mustAttend}</b> in a row to
        get back.
      {/if}
    </p>
    <div {...stylex.attrs(s.controls)}>
      <button onclick={() => skipped++} {...stylex.attrs(ui.button, ui.focus)}
        >Skip a class</button
      >
      <button onclick={() => attended++} {...stylex.attrs(ui.button, ui.focus)}
        >Attend a class</button
      >
      <button
        onclick={() => (skipped = attended = 0)}
        disabled={!skipped && !attended}
        {...stylex.attrs(ui.button, ui.focus, s.disabled)}
      >
        Reset
      </button>
    </div>
    <p {...stylex.attrs(s.fine)}>
      The app works from your exact classes, so a 74.6% that VTOP rounds up to
      75% still shows as below the line.
    </p>
  </div>
</div>

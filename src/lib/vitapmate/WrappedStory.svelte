<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { fly } from "svelte/transition";
  import { cubicOut } from "svelte/easing";
  import { wrappedVars } from "./theme.svelte";

  const slides = [
    {
      kicker: "You showed up",
      big: "86%",
      line: "attendance across 7 courses",
    },
    { kicker: "Busiest day", big: "Tuesday", line: "5 classes, back to back" },
    {
      kicker: "Top course",
      big: "Operating Systems",
      line: "your best marks this semester",
    },
  ];
  let i = $state(0);
  let dir = $state(1);
  let paused = $state(false);

  function go(step: number) {
    dir = step;
    i = (i + step + slides.length) % slides.length;
  }

  const fill = stylex.keyframes({
    from: { transform: "scaleX(0)" },
    to: { transform: "scaleX(1)" },
  });

  const s = stylex.create({
    story: {
      position: "relative",
      width: "min(100%, 17rem)",
      aspectRatio: "9 / 15",
      marginInline: "auto",
      borderRadius: 24,
      overflow: "hidden",
      backgroundColor: "var(--w-field)",
      color: "var(--w-on-field)",
      fontFamily: "system-ui, sans-serif",
      boxShadow: "0 30px 60px -30px rgb(0 0 0 / 0.8)",
      transition: "background-color 300ms, color 300ms",
    },
    bars: {
      position: "absolute",
      top: 14,
      left: 14,
      right: 14,
      zIndex: 2,
      display: "flex",
      gap: 6,
    },
    bar: {
      flexGrow: 1,
      height: 3,
      borderRadius: 9,
      backgroundColor: "color-mix(in srgb, currentColor 30%, transparent)",
      overflow: "hidden",
    },
    done: { backgroundColor: "currentColor" },
    progress: {
      display: "block",
      height: "100%",
      backgroundColor: "currentColor",
      transformOrigin: "left",
      animationName: fill,
      animationTimingFunction: "linear",
      animationFillMode: "both",
      animationDuration: {
        default: "4.2s",
        "@media (prefers-reduced-motion: reduce)": "8s",
      },
    },
    paused: { animationPlayState: "paused" },
    sample: {
      position: "absolute",
      top: 26,
      right: 14,
      zIndex: 2,
      fontSize: "0.75rem",
      fontWeight: 600,
      paddingBlock: 1,
      paddingInline: 8,
      borderRadius: 999,
      backgroundColor: "color-mix(in srgb, currentColor 18%, transparent)",
    },
    slides: { position: "absolute", inset: 0 },
    slide: {
      position: "absolute",
      inset: 0,
      display: "flex",
      flexDirection: "column",
      justifyContent: "flex-end",
      paddingBlock: 28,
      paddingInline: 22,
    },
    s1: { backgroundColor: "var(--w-accent)", color: "var(--w-on-accent)" },
    s2: { backgroundColor: "#ffd60a", color: "#1b1b21" },
    kicker: { fontWeight: 700, fontSize: "0.9375rem" },
    big: {
      marginTop: 4,
      fontSize: "clamp(2.25rem, 11vw, 3.25rem)",
      fontWeight: 800,
      letterSpacing: "-0.04em",
      lineHeight: 0.95,
      textWrap: "balance",
    },
    line: { marginTop: 10, fontSize: "0.9375rem", opacity: 0.85 },
    tap: {
      position: "absolute",
      top: 0,
      bottom: 0,
      zIndex: 1,
      cursor: "pointer",
      borderRadius: 24,
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 3,
      outlineColor: "currentColor",
      outlineOffset: -6,
    },
    prev: { left: 0, width: "40%" },
    next: { right: 0, width: "60%" },
  });
</script>

<div
  role="group"
  aria-roledescription="carousel"
  aria-label="Semester Wrapped, sample"
  style={wrappedVars()}
  onmouseenter={() => (paused = true)}
  onmouseleave={() => (paused = false)}
  onfocusin={() => (paused = true)}
  onfocusout={() => (paused = false)}
  {...stylex.attrs(s.story)}
>
  <div aria-hidden="true" {...stylex.attrs(s.bars)}>
    {#each slides as _, n (n)}
      <span {...stylex.attrs(s.bar, n < i && s.done)}>
        {#if n === i}
          {#key i}
            <i
              onanimationend={() => go(1)}
              {...stylex.attrs(s.progress, paused && s.paused)}
            ></i>
          {/key}
        {/if}
      </span>
    {/each}
  </div>
  <span {...stylex.attrs(s.sample)}>Sample</span>

  <div aria-live="polite" {...stylex.attrs(s.slides)}>
    {#key i}
      <div
        in:fly={{ x: 40 * dir, duration: 420, easing: cubicOut }}
        out:fly={{ x: -40 * dir, duration: 200 }}
        {...stylex.attrs(s.slide, i === 1 && s.s1, i === 2 && s.s2)}
      >
        <p {...stylex.attrs(s.kicker)}>{slides[i].kicker}</p>
        <p {...stylex.attrs(s.big)}>{slides[i].big}</p>
        <p {...stylex.attrs(s.line)}>{slides[i].line}</p>
      </div>
    {/key}
  </div>

  <button
    aria-label="Previous slide"
    onclick={() => go(-1)}
    {...stylex.attrs(s.tap, s.prev)}
  ></button>
  <button
    aria-label="Next slide"
    onclick={() => go(1)}
    {...stylex.attrs(s.tap, s.next)}
  ></button>
</div>

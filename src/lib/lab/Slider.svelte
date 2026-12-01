<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color } from "$lib/tokens.stylex";

  // A quiet range input: hairline track, filled up to a small round thumb.
  let {
    value = $bindable(),
    min,
    max,
    step = 1,
    label,
    accent = "#4493f8",
    oninput,
  }: {
    value: number;
    min: number;
    max: number;
    step?: number;
    label: string;
    accent?: string;
    oninput?: (v: number) => void;
  } = $props();

  const fill = $derived(`${((value - min) / (max - min)) * 100}%`);

  const s = stylex.create({
    range: {
      appearance: "none",
      width: 96,
      height: 16,
      marginInline: 4,
      backgroundColor: "transparent",
      cursor: "pointer",
      outlineStyle: "none",
      "::-webkit-slider-runnable-track": {
        height: 2,
        borderRadius: 1,
        backgroundImage:
          "linear-gradient(to right, var(--accent) var(--fill), #30363d var(--fill))",
      },
      "::-moz-range-track": {
        height: 2,
        borderRadius: 1,
        backgroundImage:
          "linear-gradient(to right, var(--accent) var(--fill), #30363d var(--fill))",
      },
      "::-webkit-slider-thumb": {
        appearance: "none",
        width: 10,
        height: 10,
        marginTop: -4,
        borderRadius: "50%",
        backgroundColor: color["--color-fg"],
        boxShadow: "0 0 0 3px #0d1117",
      },
      "::-moz-range-thumb": {
        width: 10,
        height: 10,
        borderWidth: 0,
        borderRadius: "50%",
        backgroundColor: color["--color-fg"],
        boxShadow: "0 0 0 3px #0d1117",
      },
    },
    // A ring on keyboard focus.
    ring: {
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 2,
      borderRadius: 4,
    },
  });
</script>

<input
  type="range"
  {min}
  {max}
  {step}
  bind:value
  oninput={(e) => oninput?.(+e.currentTarget.value)}
  aria-label={label}
  style="--fill: {fill}; --accent: {accent}"
  {...stylex.attrs(s.range, s.ring)}
/>

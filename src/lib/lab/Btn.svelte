<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import { color, font } from "$lib/tokens.stylex";

  let {
    onclick,
    pressed,
    label,
    title,
    disabled = false,
    children,
  }: {
    onclick: (e: MouseEvent) => void;
    /** Set for toggles (play/pause, chosen example). */
    pressed?: boolean;
    label?: string;
    title?: string;
    disabled?: boolean;
    children: Snippet;
  } = $props();

  // Borderless mono text control: quiet until hovered or pressed.
  const s = stylex.create({
    btn: {
      paddingBlock: 2,
      paddingInline: 6,
      borderRadius: 4,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      lineHeight: 1.4,
      whiteSpace: "nowrap",
      fontVariantNumeric: "tabular-nums",
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-fg"],
        ":disabled": color["--color-border-strong"],
      },
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
        ":active": color["--color-border"],
        ":disabled": "transparent",
      },
      cursor: { default: "pointer", ":disabled": "default" },
      transition: "color 120ms ease, background-color 120ms ease",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 1,
    },
    on: { color: color["--color-fg"], backgroundColor: color["--color-card"] },
  });
</script>

<button
  type="button"
  aria-pressed={pressed}
  aria-label={label}
  {title}
  {disabled}
  {onclick}
  {...stylex.attrs(s.btn, pressed && s.on)}
>
  {@render children()}
</button>

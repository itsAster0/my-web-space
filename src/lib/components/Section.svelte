<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import { color, font } from "$lib/tokens.stylex";

  let {
    label,
    index,
    children,
  }: { label: string; index: number; children: Snippet } = $props();

  const s = stylex.create({
    section: { marginTop: 56 },
    head: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: 8,
      fontSize: "0.875rem",
      color: color["--color-muted"],
    },
    index: {
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
  });
</script>

<section {...stylex.attrs(s.section)}>
  <h2 {...stylex.attrs(s.head)}>
    {label}
    <!-- Sections count in hex, like memory addresses. -->
    <span {...stylex.attrs(s.index)}
      >0x{index.toString(16).padStart(2, "0")}</span
    >
  </h2>
  {@render children()}
</section>

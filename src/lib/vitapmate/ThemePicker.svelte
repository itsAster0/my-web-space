<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { palettes, modes, theme } from "./theme.svelte";

  const modeLabel = {
    system: "System",
    light: "Light",
    dark: "Dark",
    black: "Black",
  } as const;

  const s = stylex.create({
    set: { minWidth: 0 },
    legend: {
      marginBottom: 10,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    // Visually hidden but still focusable, so each option stays a real radio.
    input: {
      position: "absolute",
      opacity: 0,
      width: 1,
      height: 1,
      pointerEvents: "none",
    },
    pals: { display: "flex", flexWrap: "wrap", gap: 8 },
    option: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: 8,
      paddingBlock: 5,
      paddingLeft: 8,
      paddingRight: 12,
      borderRadius: 999,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border-strong"],
        ":hover": color["--color-subtle"],
        ":has(:checked)": color["--color-link"],
      },
      backgroundColor: {
        default: color["--color-card"],
        ":has(:checked)": `color-mix(in srgb, ${color["--color-link"]} 12%, ${color["--color-card"]})`,
      },
      outlineStyle: { default: "none", ":has(:focus-visible)": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 2,
      fontSize: "0.8125rem",
      color: {
        default: color["--color-muted"],
        ":has(:checked)": color["--color-fg"],
      },
      cursor: "pointer",
      transition: "border-color 150ms ease, background-color 150ms ease",
    },
    swatch: {
      width: 14,
      height: 14,
      borderRadius: "50%",
      backgroundImage:
        "conic-gradient(var(--seed) 0 50%, color-mix(in srgb, var(--seed) 35%, #fff) 0 75%, color-mix(in srgb, var(--seed) 60%, #000) 0)",
    },
    modes: { marginTop: 20 },
    seg: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      overflow: "hidden",
      maxWidth: "24rem",
    },
    segItem: {
      position: "relative",
      paddingBlock: 6,
      textAlign: "center",
      fontSize: "0.8125rem",
      cursor: "pointer",
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-fg"],
        ":has(:checked)": color["--color-fg"],
      },
      backgroundColor: {
        default: "transparent",
        ":has(:checked)": color["--color-border-strong"],
      },
      outlineStyle: { default: "none", ":has(:focus-visible)": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: -2,
      transition: "background-color 150ms ease, color 150ms ease",
    },
    segDivider: {
      borderLeftWidth: 1,
      borderLeftStyle: "solid",
      borderLeftColor: color["--color-border-strong"],
    },
  });
</script>

<fieldset {...stylex.attrs(s.set)}>
  <legend {...stylex.attrs(s.legend)}>colour</legend>
  <div {...stylex.attrs(s.pals)}>
    {#each palettes as p (p.id)}
      <label style="--seed:{p.seed}" {...stylex.attrs(s.option)}>
        <input
          type="radio"
          name="vm-palette"
          value={p.id}
          bind:group={theme.palette}
          {...stylex.attrs(s.input)}
        />
        <span aria-hidden="true" {...stylex.attrs(s.swatch)}></span>
        {p.name}
      </label>
    {/each}
  </div>
</fieldset>

<fieldset {...stylex.attrs(s.set, s.modes)}>
  <legend {...stylex.attrs(s.legend)}>mode</legend>
  <div {...stylex.attrs(s.seg)}>
    {#each modes as m, i (m)}
      <label {...stylex.attrs(s.segItem, i > 0 && s.segDivider)}>
        <input
          type="radio"
          name="vm-mode"
          value={m}
          bind:group={theme.mode}
          {...stylex.attrs(s.input)}
        />
        {modeLabel[m]}
      </label>
    {/each}
  </div>
</fieldset>

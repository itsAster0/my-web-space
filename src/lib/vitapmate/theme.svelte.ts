import { MediaQuery } from "svelte/reactivity";

/* The app's palettes (design/src/vitapmate/ui/ColorTables.kt), light and dark tones.
   They colour only the sample screens on the page, never the page itself. */
export const palettes = [
  {
    id: "graphite",
    name: "Graphite",
    seed: "#3f3f46",
    fieldL: "#c7c5ce",
    softL: "#e3e1ea",
    fieldD: "#46464d",
    onFieldD: "#e3e1ea",
    accentD: "#c7c5ce",
    onAccentD: "#1b1b21",
  },
  {
    id: "indigo",
    name: "Indigo",
    seed: "#4f46e5",
    fieldL: "#c3c0ff",
    softL: "#e2dfff",
    fieldD: "#3323cc",
    onFieldD: "#e2dfff",
    accentD: "#c3c0ff",
    onAccentD: "#1d00a5",
  },
  {
    id: "ocean",
    name: "Ocean",
    seed: "#0369a1",
    fieldL: "#94ccff",
    softL: "#cde5ff",
    fieldD: "#004b74",
    onFieldD: "#cde5ff",
    accentD: "#94ccff",
    onAccentD: "#003352",
  },
  {
    id: "violet",
    name: "Violet",
    seed: "#7c3aed",
    fieldL: "#d2bbff",
    softL: "#eaddff",
    fieldD: "#5a00c6",
    onFieldD: "#eaddff",
    accentD: "#d2bbff",
    onAccentD: "#3f008e",
  },
] as const;
export const modes = ["system", "light", "dark", "black"] as const;

export type PaletteId = (typeof palettes)[number]["id"];
export type Mode = (typeof modes)[number];

export const theme = $state<{ palette: PaletteId; mode: Mode }>({
  palette: "indigo",
  mode: "dark",
});

const prefersDark = new MediaQuery("prefers-color-scheme: dark", true);

/** The phone demo's colours for the picked palette and mode, as CSS variables. */
export function phoneVars() {
  const p = palettes.find((x) => x.id === theme.palette) ?? palettes[1];
  const light =
    theme.mode === "light" || (theme.mode === "system" && !prefersDark.current);
  const bg = light ? "#fbf9f9" : theme.mode === "black" ? "#000000" : "#121414";
  const v = light
    ? {
        a: p.fieldL,
        bg,
        frame: "#e3e2e2",
        fg: "#1b1c1c",
        muted: "#464747",
        track: "#e3e2e2",
        card: p.softL,
        good: "#0f7a3a",
        bad: "#ba1a1a",
        okbg: "#c4eed0",
        okfg: "#0f5223",
        waitbg: "#ffe08a",
        waitfg: "#5c4300",
      }
    : {
        a: p.accentD,
        bg,
        frame: "#1b1c1c",
        fg: "#e3e2e2",
        muted: "#c7c6c6",
        track: "#343535",
        card: `color-mix(in srgb, ${p.accentD} 20%, ${theme.mode === "black" ? "#121414" : "#1f2020"})`,
        good: "#6ee7a8",
        bad: "#ffb4ab",
        okbg: "#1f5130",
        okfg: "#a8f0bc",
        waitbg: "#574500",
        waitfg: "#ffe08a",
      };
  return Object.entries(v)
    .map(([k, val]) => `--ph-${k}:${val}`)
    .join(";");
}

/** The Wrapped story's colours for the picked palette. */
export function wrappedVars() {
  const p = palettes.find((x) => x.id === theme.palette) ?? palettes[1];
  return `--w-field:${p.fieldD};--w-on-field:${p.onFieldD};--w-accent:${p.accentD};--w-on-accent:${p.onAccentD}`;
}

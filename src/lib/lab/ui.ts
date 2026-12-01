import * as stylex from "@stylexjs/stylex";
import { color, font } from "$lib/tokens.stylex";

/** Size a canvas to its CSS box at device resolution (capped at 2×) and draw in CSS pixels. */
export function fit(c: HTMLCanvasElement) {
  const dpr = Math.min(devicePixelRatio, 2);
  c.width = c.clientWidth * dpr;
  c.height = c.clientHeight * dpr;
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W: c.clientWidth, H: c.clientHeight };
}

export const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The demo frame the lab notes share: a bordered box with mono control strips. */
export const ui = stylex.create({
  frame: {
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color["--color-border"],
    overflow: "hidden",
  },
  canvas: { display: "block", width: "100%" },
  pixel: { imageRendering: "pixelated" },
  strip: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 2,
    rowGap: 4,
    minHeight: 32,
    paddingBlock: 4,
    paddingInline: 6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color["--color-border"],
    fontFamily: font["--font-mono"],
    fontSize: "0.75rem",
    color: color["--color-subtle"],
    fontVariantNumeric: "tabular-nums",
  },
  sep: { paddingInline: 4, color: color["--color-border-strong"] },
  right: { marginLeft: "auto" },
  fg: { color: color["--color-fg"] },
  blue: { color: color["--color-link"] },
  orange: { color: color["--color-orange"] },
  purple: { color: color["--color-purple"] },
  green: { color: color["--color-green"] },
  red: { color: color["--color-code"] },
  slider: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    paddingInline: 6,
    color: color["--color-muted"],
  },
  input: {
    flexGrow: 1,
    minWidth: 0,
    height: 28,
    paddingInline: 6,
    borderRadius: 4,
    backgroundColor: color["--color-card"],
    color: color["--color-fg"],
    fontFamily: font["--font-mono"],
    fontSize: "0.8125rem",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 1,
    outlineColor: color["--color-primary"],
  },
  note: {
    marginTop: 8,
    fontFamily: font["--font-mono"],
    fontSize: "0.75rem",
    color: color["--color-muted"],
  },
});

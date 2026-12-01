import * as stylex from "@stylexjs/stylex";
import { color, font } from "$lib/tokens.stylex";

// Shared pieces of the /vitapmate pages, in the site's GitHub Dark look.
export const ui = stylex.create({
  focus: {
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    outlineColor: color["--color-primary"],
    outlineOffset: 3,
  },
  link: {
    color: color["--color-fg"],
    textDecorationLine: "underline",
    textDecorationColor: {
      default: color["--color-border-strong"],
      ":hover": color["--color-link"],
    },
    textUnderlineOffset: 3,
    transition: "text-decoration-color 150ms ease",
  },
  mono: {
    fontFamily: font["--font-mono"],
    fontSize: "0.75rem",
    color: color["--color-subtle"],
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    paddingBlock: 7,
    paddingInline: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: color["--color-border-strong"],
      ":hover": color["--color-subtle"],
    },
    backgroundColor: {
      default: color["--color-card"],
      ":hover": "#1f242c",
    },
    color: color["--color-fg"],
    fontSize: "0.875rem",
    fontWeight: 500,
    lineHeight: 1.4,
    cursor: "pointer",
    transition: "border-color 150ms ease, background-color 150ms ease",
  },
  pill: {
    display: "inline-block",
    paddingBlock: 1,
    paddingInline: 8,
    borderRadius: 4,
    backgroundColor: color["--color-card"],
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color["--color-border-strong"],
    fontSize: "0.75rem",
    color: color["--color-muted"],
    whiteSpace: "nowrap",
  },
  card: {
    backgroundColor: color["--color-card"],
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color["--color-border"],
    borderRadius: 6,
  },
});

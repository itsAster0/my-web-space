<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { Snippet } from "svelte";
  import { color, font } from "$lib/tokens.stylex";

  let {
    href,
    title,
    subtitle,
    meta,
    pill = false,
    icon,
  }: {
    href: string;
    title: string;
    subtitle?: string;
    /** Right-aligned detail: a date, a year range, or a platform. */
    meta?: string;
    /** Show `meta` as a small tag instead of plain mono text. */
    pill?: boolean;
    icon?: Snippet;
  } = $props();

  const external = $derived(/^https?:/.test(href));

  const s = stylex.create({
    row: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      paddingBlock: 14,
      borderBottomWidth: 1,
      borderBottomStyle: "solid",
      borderBottomColor: color["--color-border"],
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 4,
      borderRadius: 2,
    },
    icon: {
      flexShrink: 0,
      width: 36,
      height: 36,
      filter: {
        default: "grayscale(1)",
        [stylex.when.ancestor(":hover")]: "none",
        [stylex.when.ancestor(":focus-visible")]: "none",
      },
      transition: "filter 300ms ease",
    },
    text: { flexGrow: 1, minWidth: 0, lineHeight: 1.45 },
    title: {
      display: "block",
      color: {
        default: color["--color-fg"],
        [stylex.when.ancestor(":hover")]: color["--color-link"],
      },
      fontSize: "0.9375rem",
      fontWeight: 500,
      transition: "color 150ms ease",
    },
    subtitle: {
      display: "block",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      color: color["--color-muted"],
      fontSize: "0.875rem",
    },
    meta: {
      flexShrink: 0,
      alignSelf: "flex-end",
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
    pill: {
      paddingBlock: 1,
      paddingInline: 8,
      borderRadius: 4,
      backgroundColor: color["--color-card"],
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
    },
  });
</script>

<a
  {href}
  target={external ? "_blank" : undefined}
  rel={external ? "noreferrer" : undefined}
  {...stylex.attrs(stylex.defaultMarker(), s.row)}
>
  {#if icon}<span {...stylex.attrs(s.icon)}>{@render icon()}</span>{/if}
  <span {...stylex.attrs(s.text)}>
    <span {...stylex.attrs(s.title)}>{title}</span>
    {#if subtitle}<span {...stylex.attrs(s.subtitle)}>{subtitle}</span>{/if}
  </span>
  {#if meta}<span {...stylex.attrs(s.meta, pill && s.pill)}>{meta}</span>{/if}
</a>

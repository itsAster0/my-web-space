<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";

  let {
    value = $bindable(""),
    placeholder = "fuzzy find…",
    label = "filter items",
    matches,
    total,
    onenter,
  }: {
    value?: string;
    placeholder?: string;
    label?: string;
    matches: number;
    total: number;
    onenter?: () => void;
  } = $props();

  let input: HTMLInputElement;
  let focused = $state(false);
  const active = $derived(value.trim().length > 0);

  function onWindowKey(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    const typing =
      e.target instanceof Element &&
      e.target.closest("input, textarea, select, [contenteditable]");
    if (typing) return;
    if (e.key === "/" || e.key === "f") {
      e.preventDefault();
      input.focus();
      input.select();
    }
  }

  function onInputKey(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      if (value) value = "";
      else input.blur();
    } else if (e.key === "Enter" && active && matches > 0 && onenter) {
      e.preventDefault();
      onenter();
    }
  }

  const s = stylex.create({
    bar: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginTop: 14,
      paddingInline: 10,
      height: 36,
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border"],
        ":focus-within": color["--color-border-strong"],
      },
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
      transition: "border-color 150ms ease",
    },
    prompt: { color: color["--color-green"], userSelect: "none" },
    cmd: { color: color["--color-subtle"], userSelect: "none" },
    input: {
      flexGrow: 1,
      minWidth: 0,
      height: "100%",
      backgroundColor: "transparent",
      color: color["--color-fg"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      borderStyle: "none",
      outlineStyle: "none",
    },
    meta: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      flexShrink: 0,
      fontVariantNumeric: "tabular-nums",
    },
    clear: {
      paddingInline: 4,
      borderRadius: 3,
      cursor: "pointer",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-fg"],
      },
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
    kbd: {
      paddingBlock: 1,
      paddingInline: 5,
      borderRadius: 4,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      fontSize: "0.6875rem",
      lineHeight: 1.4,
      color: color["--color-subtle"],
      userSelect: "none",
    },
  });
</script>

<svelte:window onkeydown={onWindowKey} />

<div {...stylex.attrs(s.bar)}>
  <span aria-hidden="true" {...stylex.attrs(s.prompt)}>$</span>
  <span aria-hidden="true" {...stylex.attrs(s.cmd)}>fzf</span>
  <input
    bind:this={input}
    bind:value
    data-page-find=""
    type="text"
    role="searchbox"
    {placeholder}
    aria-label={label}
    spellcheck="false"
    autocomplete="off"
    onfocus={() => (focused = true)}
    onblur={() => (focused = false)}
    onkeydown={onInputKey}
    {...stylex.attrs(s.input)}
  />
  <span {...stylex.attrs(s.meta)}>
    {#if active}
      <span>{matches}/{total}</span>
      {#if focused && matches > 0 && onenter}
        <kbd title="open top match" {...stylex.attrs(s.kbd)}>↵</kbd>
      {/if}
      <button
        type="button"
        aria-label="clear filter"
        title="clear (esc)"
        onclick={() => {
          value = "";
          input.focus();
        }}
        {...stylex.attrs(s.clear)}>×</button
      >
    {:else if focused}
      <kbd {...stylex.attrs(s.kbd)}>esc</kbd>
    {:else}
      <kbd title="press / or f to find" {...stylex.attrs(s.kbd)}>/</kbd>
    {/if}
  </span>
</div>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { page } from "$app/state";
  import { huffman } from "$lib/lab/huffman";
  import { color, font } from "$lib/tokens.stylex";

  // Easter egg: select a sentence anywhere and see how many bits it really carries.
  let text = $state("");

  $effect(() => {
    let timer = 0;
    const read = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const sel = getSelection();
        const node = sel?.anchorNode?.parentElement;
        // Not inside form fields or the command palette, and not on the note it links to.
        if (
          !sel ||
          node?.closest("input, textarea, dialog") ||
          page.url.pathname === "/lab/huffman"
        ) {
          text = "";
          return;
        }
        const t = sel.toString().trim();
        text = t.length >= 12 ? t.slice(0, 400) : "";
      }, 350);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (text = "");
    document.addEventListener("selectionchange", read);
    addEventListener("keydown", esc);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", read);
      removeEventListener("keydown", esc);
    };
  });

  const h = $derived(text ? huffman(text) : null);

  const s = stylex.create({
    chip: {
      position: "fixed",
      left: "50%",
      bottom: 16,
      zIndex: 20,
      transform: "translateX(-50%)",
      maxWidth: "calc(100% - 32px)",
      paddingBlock: 6,
      paddingInline: 12,
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    fg: { color: color["--color-fg"] },
    link: {
      color: {
        default: color["--color-link"],
        ":hover": color["--color-link-hover"],
      },
    },
  });
</script>

{#if h}
  <p role="status" {...stylex.attrs(s.chip)}>
    H = <span {...stylex.attrs(s.fg)}>{h.entropy.toFixed(2)}</span>
    bits/char · {h.bits} Huffman bits, {8 * h.total} ASCII ·
    <a
      href="/lab/huffman?t={encodeURIComponent(text)}"
      {...stylex.attrs(s.link)}>open tree →</a
    >
  </p>
{/if}

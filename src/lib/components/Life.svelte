<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { step } from "$lib/life";

  // Easter egg: the Konami code runs Conway's Game of Life over the page. Esc stops it.
  const CODE = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ];
  const CELL = 12;

  let on = $state(false);
  let canvas: HTMLCanvasElement | undefined = $state();
  let typed = 0;

  let size = $state(0);

  function onKey(e: KeyboardEvent) {
    const t = e.target;
    if (
      t instanceof Element &&
      t.closest("input, textarea, select, [contenteditable]")
    )
      return;
    if (e.key === "Escape") {
      // An open dialog (the command palette) gets Escape first.
      if (!document.querySelector("dialog[open]")) on = false;
      return;
    }
    typed =
      e.key.toLowerCase() === CODE[typed].toLowerCase()
        ? typed + 1
        : e.key === CODE[0]
          ? 1
          : 0;
    if (typed === CODE.length) {
      typed = 0;
      on = !on;
    }
  }

  $effect(() => {
    const fit = () => (size = innerWidth * 10000 + innerHeight);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  });

  // The command palette's `life` command toggles it too.
  $effect(() => {
    const toggle = () => (on = !on);
    addEventListener("life:toggle", toggle);
    return () => removeEventListener("life:toggle", toggle);
  });

  $effect(() => {
    if (!on || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const w = Math.ceil(innerWidth / CELL);
    const h = Math.ceil(innerHeight / CELL);
    canvas.width = w * CELL;
    canvas.height = h * CELL;
    void size;
    // Seed from the page itself: text becomes live cells, plus a little noise.
    let grid: Uint8Array = new Uint8Array(w * h);
    for (const el of document.querySelectorAll(
      "main p, main h1, main h2, main a, main li, main span",
    )) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      for (
        let y = Math.floor(r.top / CELL);
        y <= Math.floor(r.bottom / CELL);
        y++
      )
        for (
          let x = Math.floor(r.left / CELL);
          x <= Math.floor(r.right / CELL);
          x++
        )
          if (x >= 0 && y >= 0 && x < w && y < h && Math.random() < 0.45)
            grid[y * w + x] = 1;
    }
    for (let i = 0; i < grid.length; i++) if (Math.random() < 0.04) grid[i] = 1;
    const slow = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fill = getComputedStyle(canvas).color;

    const draw = () => {
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx.fillStyle = fill;
      for (let i = 0; i < grid.length; i++)
        if (grid[i])
          ctx.fillRect(
            (i % w) * CELL + 1,
            Math.floor(i / w) * CELL + 1,
            CELL - 2,
            CELL - 2,
          );
      grid = step(grid, w, h);
    };
    draw();
    const id = setInterval(draw, slow ? 1000 : 110);
    return () => clearInterval(id);
  });

  const s = stylex.create({
    canvas: {
      position: "fixed",
      inset: 0,
      zIndex: 50,
      pointerEvents: "none",
      opacity: 0.3,
      color: color["--color-green"],
    },
    toast: {
      position: "fixed",
      bottom: 16,
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 51,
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
    },
    link: {
      color: {
        default: color["--color-link"],
        ":hover": color["--color-link-hover"],
      },
    },
  });
</script>

<svelte:window onkeydown={onKey} />

{#if on}
  <canvas bind:this={canvas} aria-hidden="true" {...stylex.attrs(s.canvas)}
  ></canvas>
  <p role="status" {...stylex.attrs(s.toast)}>
    conway's game of life · esc to stop ·
    <a href="/lab/life" onclick={() => (on = false)} {...stylex.attrs(s.link)}
      >how it works →</a
    >
  </p>
{/if}

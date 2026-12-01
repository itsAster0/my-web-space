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

  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") return void (on = false);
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
    let grid: Uint8Array = Uint8Array.from({ length: w * h }, () =>
      Math.random() < 0.18 ? 1 : 0,
    );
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

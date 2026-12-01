<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { distance, lorenzStep, type Vec3 } from "$lib/lab/lorenz";
  import { color, font } from "$lib/tokens.stylex";

  // Background: the Lorenz attractor traces itself slowly behind the page.
  let canvas: HTMLCanvasElement;
  // Click empty space (or press l) to add a twin path a millionth away.
  let twinOn = $state(false);
  let gap = $state(1e-6);

  onMount(() => {
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    const stroke = getComputedStyle(canvas).color;
    let raf = 0;
    let p: Vec3 = [0.1, 0, 0];
    let twin: Vec3 | null = null;
    let frames = 0;
    let scale = 1;
    let cx = 0;
    let cy = 0;

    const resize = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.6;
      // The x–z projection spans about 50 × 50 units; fit it to the screen.
      scale = Math.min(innerWidth, innerHeight) / 60;
      cx = innerWidth / 2;
      cy = innerHeight / 2 + 25 * scale;
    };

    const draw = (steps: number) => {
      ctx.beginPath();
      for (let i = 0; i < steps; i++) {
        const q = lorenzStep(p, 0.005);
        ctx.moveTo(cx + p[0] * scale, cy - p[2] * scale);
        ctx.lineTo(cx + q[0] * scale, cy - q[2] * scale);
        p = q;
      }
      ctx.stroke();
      if (!twin) return;
      ctx.save();
      ctx.strokeStyle = "#d29922";
      ctx.beginPath();
      for (let i = 0; i < steps; i++) {
        const q = lorenzStep(twin, 0.005);
        ctx.moveTo(cx + twin[0] * scale, cy - twin[2] * scale);
        ctx.lineTo(cx + q[0] * scale, cy - q[2] * scale);
        twin = q;
      }
      ctx.stroke();
      ctx.restore();
      if (++frames % 10 === 0) gap = distance(p, twin);
    };

    const spawn = () => {
      twin = [p[0] + 1e-6, p[1], p[2]];
      gap = 1e-6;
      twinOn = true;
    };
    const onClick = (e: MouseEvent) => {
      // Only clicks on bare background, not on links, text or buttons.
      if (e.target instanceof Element && e.target.matches("html, body, main"))
        spawn();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "l" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (
        t instanceof Element &&
        t.closest("input, textarea, select, [contenteditable]")
      )
        return;
      spawn();
    };
    addEventListener("click", onClick);
    addEventListener("keydown", onKey);

    resize();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(12000);
    } else {
      let drawn = 0;
      const frame = () => {
        draw(6);
        // Clear and start over once the wings are well filled in.
        if ((drawn += 6) > 30000) {
          ctx.clearRect(0, 0, innerWidth, innerHeight);
          drawn = 0;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }

    const onResize = () => {
      resize();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      removeEventListener("click", onClick);
      removeEventListener("keydown", onKey);
    };
  });

  const s = stylex.create({
    canvas: {
      position: "fixed",
      inset: 0,
      // Pages that show it give <main> position: relative so content stacks above.
      zIndex: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      color: color["--color-primary"],
      opacity: 0.16,
      // Fade toward the bottom so the footer stays clean.
      maskImage: "linear-gradient(to bottom, black 55%, transparent)",
    },
    chip: {
      position: "fixed",
      right: 16,
      bottom: 16,
      zIndex: 10,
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
    },
    orange: { color: color["--color-orange"] },
    link: {
      color: {
        default: color["--color-link"],
        ":hover": color["--color-link-hover"],
      },
    },
  });
</script>

<canvas bind:this={canvas} aria-hidden="true" {...stylex.attrs(s.canvas)}
></canvas>
{#if twinOn}
  <p role="status" {...stylex.attrs(s.chip)}>
    <span {...stylex.attrs(s.orange)}>twin</span> started 1e-6 away · now
    {gap < 0.01 ? gap.toExponential(0) : gap.toFixed(1)} apart ·
    <a href="/lab/lorenz" {...stylex.attrs(s.link)}>why →</a>
  </p>
{/if}

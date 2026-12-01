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
  // Growth rate of the gap, measured between gap = 1e-4 and gap = 1: an estimate of λ₁.
  let lambda: number | null = $state(null);
  // A live readout of the integration, so the background is a running experiment.
  let now = $state({ t: 0, p: [0.1, 0, 0] as Vec3 });

  onMount(() => {
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    const stroke = getComputedStyle(canvas).color;
    let raf = 0;
    let p: Vec3 = [0.1, 0, 0];
    let twin: Vec3 | null = null;
    let frames = 0;
    let steps = 0;
    let mark: [number, number] | null = null;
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

    const draw = (n: number) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const q = lorenzStep(p, 0.005);
        ctx.moveTo(cx + p[0] * scale, cy - p[2] * scale);
        ctx.lineTo(cx + q[0] * scale, cy - q[2] * scale);
        p = q;
      }
      ctx.stroke();
      steps += n;
      if (steps % 60 < n) now = { t: steps * 0.005, p };
      if (!twinOn) twin = null;
      if (!twin) return;
      ctx.save();
      ctx.strokeStyle = "#d29922";
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const q = lorenzStep(twin, 0.005);
        ctx.moveTo(cx + twin[0] * scale, cy - twin[2] * scale);
        ctx.lineTo(cx + q[0] * scale, cy - q[2] * scale);
        twin = q;
      }
      ctx.stroke();
      ctx.restore();
      if (++frames % 10 === 0) gap = distance(p, twin);
      const d = distance(p, twin);
      const t = steps * 0.005;
      if (!mark && d > 1e-4) mark = [t, Math.log(d)];
      if (mark && lambda === null && d > 1)
        lambda = (Math.log(d) - mark[1]) / (t - mark[0]);
    };

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spawn = () => {
      twin = [p[0] + 1e-6, p[1], p[2]];
      gap = 1e-6;
      lambda = null;
      mark = null;
      twinOn = true;
      // No animation loop under reduced motion, so draw the twin's path in one go.
      if (calm) draw(6000);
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
    if (calm) {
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
    readout: {
      position: "fixed",
      left: 16,
      bottom: 16,
      zIndex: 0,
      display: { default: "none", "@media (min-width: 900px)": "block" },
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      lineHeight: 1.6,
      fontVariantNumeric: "tabular-nums",
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-link"],
      },
    },
    close: {
      marginLeft: 8,
      color: {
        default: color["--color-subtle"],
        ":hover": color["--color-fg"],
      },
      cursor: "pointer",
    },
    line: { display: "block", whiteSpace: "nowrap" },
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
<a
  href="/lab/lorenz"
  title="the Lorenz system, integrated live"
  {...stylex.attrs(s.readout)}
>
  <span {...stylex.attrs(s.line)}
    >σ 10 · ρ 28 · β 8/3 · t {now.t.toFixed(1)}</span
  >
  <span {...stylex.attrs(s.line)}
    >({now.p.map((v) => v.toFixed(1)).join(", ")})</span
  >
</a>
{#if twinOn}
  <p role="status" {...stylex.attrs(s.chip)}>
    <span {...stylex.attrs(s.orange)}>twin</span> started 1e-6 away · now
    {gap < 0.01 ? gap.toExponential(0) : gap.toFixed(1)} apart ·
    {#if lambda !== null}
      grew like e^({lambda.toFixed(2)}t), λ₁ ≈ 0.91 ·
    {/if}
    <a href="/lab/lorenz" {...stylex.attrs(s.link)}>why →</a>
    <button
      type="button"
      aria-label="dismiss"
      onclick={() => (twinOn = false)}
      {...stylex.attrs(s.close)}>×</button
    >
  </p>
{/if}

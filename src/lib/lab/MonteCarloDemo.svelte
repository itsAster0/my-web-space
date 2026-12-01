<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import Btn from "./Btn.svelte";
  import { solve } from "./challenge";
  import {
    dart,
    estimate,
    haltonSource,
    needle,
    rule30Source,
    SIGMA,
  } from "./montecarlo";
  import { onScreen } from "./onscreen";
  import { mulberry32 } from "./rng";
  import { fit, still, ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  type Mode = "darts" | "needles";
  const RATES = [1, 10, 100, 1000];
  const MAX = 10_000_000;

  let mode: Mode = $state("darts");
  let rate = $state(10);
  let running = $state(false);
  let n = $state(0);
  let hits = $state(0);
  let canvas: HTMLCanvasElement | undefined = $state();
  let plot: HTMLCanvasElement | undefined = $state();
  // Where the random numbers come from: a PRNG, an even quasi-random sequence, or Rule 30.
  type Source = "random" | "halton" | "rule 30";
  const SOURCES: Source[] = ["random", "halton", "rule 30"];
  let source: Source = $state("random");
  const make = (): (() => number) =>
    source === "halton"
      ? haltonSource()
      : source === "rule 30"
        ? rule30Source()
        : mulberry32(Math.floor(Math.random() * 2 ** 32));
  let rand = mulberry32(1);
  let plotDirty = true;
  // (log₁₀ n, log₁₀ |error|) samples for the convergence plot.
  let errs: [number, number][] = [];
  let next = 1;

  function reset() {
    n = hits = 0;
    errs = [];
    next = 1;
    rand = make();
    plotDirty = true;
    const c = canvas && fit(canvas);
    c?.ctx.clearRect(0, 0, c.W, c.H);
    if (c) drawBoard(c.ctx, c.W, c.H);
  }

  function drawBoard(ctx: CanvasRenderingContext2D, W: number, H: number) {
    ctx.strokeStyle = "#30363d";
    ctx.lineWidth = 1;
    if (mode === "darts") {
      ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
      ctx.beginPath();
      ctx.arc(0, H, W, -Math.PI / 2, 0);
      ctx.stroke();
    } else
      for (let k = 0; k <= 4; k++) {
        ctx.beginPath();
        ctx.moveTo(0, (k * H) / 4);
        ctx.lineTo(W, (k * H) / 4);
        ctx.stroke();
      }
  }

  onMount(() => {
    running = !still();
  });
  $effect(() => {
    void [mode, source];
    reset();
  });
  $effect(() => {
    if (n > 0 && Math.abs(estimate[mode](hits, n) - Math.PI) < 1e-4)
      solve("/lab/montecarlo");
  });

  $effect(() => {
    if (!canvas || !plot) return;
    const { ctx, W, H } = fit(canvas);
    const pl = fit(plot);
    drawBoard(ctx, W, H);
    const vis = onScreen(canvas);
    let raf = 0;
    const frame = () => {
      if (vis.on && running && n < MAX) {
        plotDirty = true;
        // Rule 30 costs a few thousand cell updates per number, so it runs slower.
        const k = source === "rule 30" ? Math.min(rate, 100) : rate;
        // Count in locals and publish once a frame, not once per throw.
        let ln = n;
        let lh = hits;
        // Draw at most a few hundred marks a frame; the rest are only counted.
        for (let i = 0; i < k; i++) {
          ln++;
          if (mode === "darts") {
            const d = dart(rand);
            lh += +d.hit;
            if (i < 300) {
              ctx.fillStyle = d.hit
                ? "rgba(68,147,248,0.8)"
                : "rgba(210,153,34,0.8)";
              ctx.fillRect(d.x * W - 1, H - d.y * H - 1, 2, 2);
            }
          } else {
            const d = needle(rand);
            lh += +d.hit;
            if (i < 60) {
              // Lines are a quarter of the height apart; place the needle in a random band.
              // Placement is cosmetic, so it does not draw from the source being tested.
              const band = Math.floor(Math.random() * 4);
              const u = H / 4;
              const cx = Math.random() * W;
              const cy = (band + 1 - d.y) * u;
              const dx = (Math.cos(d.a) * u) / 2;
              const dy = (Math.sin(d.a) * u) / 2;
              ctx.strokeStyle = d.hit
                ? "rgba(68,147,248,0.7)"
                : "rgba(210,153,34,0.5)";
              ctx.beginPath();
              ctx.moveTo(cx - dx, cy - dy);
              ctx.lineTo(cx + dx, cy + dy);
              ctx.stroke();
            }
          }
          // Log-spaced samples, about 40 per decade.
          if (ln >= next && lh) {
            errs.push([
              Math.log10(ln),
              Math.log10(Math.abs(estimate[mode](lh, ln) - Math.PI) + 1e-12),
            ]);
            next = Math.max(ln + 1, Math.ceil(ln * 1.06));
          }
        }
        n = ln;
        hits = lh;
      }
      if (!plotDirty) {
        raf = requestAnimationFrame(frame);
        return;
      }
      plotDirty = false;
      // log-log axes: n from 1 to 10⁷, error from 10⁻⁵ to 10.
      pl.ctx.clearRect(0, 0, pl.W, pl.H);
      const X = (lx: number) => (lx / 7) * pl.W;
      const Y = (ly: number) => pl.H - ((ly + 5) / 6) * pl.H;
      pl.ctx.fillStyle = "#21262d";
      for (let k = -5; k <= 1; k++) pl.ctx.fillRect(0, Y(k), pl.W, 0.5);
      // σ/√n: a straight line of slope −½.
      pl.ctx.strokeStyle = "#a371f7";
      pl.ctx.setLineDash([3, 3]);
      pl.ctx.beginPath();
      pl.ctx.moveTo(X(0), Y(Math.log10(SIGMA[mode])));
      pl.ctx.lineTo(X(7), Y(Math.log10(SIGMA[mode]) - 3.5));
      pl.ctx.stroke();
      pl.ctx.setLineDash([]);
      pl.ctx.fillStyle = "#e6edf3";
      for (const [lx, ly] of errs)
        pl.ctx.fillRect(X(lx) - 1, Y(Math.max(-5, ly)) - 1, 2, 2);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  const est = $derived(n && hits ? estimate[mode](hits, n) : NaN);

  const s = stylex.create({
    canvas: { aspectRatio: "1", backgroundColor: color["--color-bg"] },
    plot: {
      display: "block",
      width: "100%",
      height: 96,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <canvas
    bind:this={canvas}
    aria-label={mode === "darts"
      ? "Random darts in a unit square, with blue points inside the quarter circle."
      : "Needles dropped on parallel lines, with blue needles crossing a line."}
    {...stylex.attrs(ui.canvas, s.canvas)}
  ></canvas>
  <canvas
    bind:this={plot}
    aria-label="Log-log plot of estimation error against throw count, with a dashed line for 1 over root n."
    {...stylex.attrs(s.plot)}
  ></canvas>
  <div {...stylex.attrs(ui.strip)}>
    <Btn
      pressed={running}
      label={running ? "pause" : "play"}
      onclick={() => (running = !running)}
    >
      <span {...stylex.attrs(running && ui.green)}>{running ? "●" : "○"}</span>
      {running ? "pause" : "play"}
    </Btn>
    <Btn onclick={reset}>reset</Btn>
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    <Btn pressed={mode === "darts"} onclick={() => (mode = "darts")}>darts</Btn>
    <Btn pressed={mode === "needles"} onclick={() => (mode = "needles")}
      >buffon's needles</Btn
    >
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    {#each RATES as r (r)}
      <Btn pressed={rate === r} onclick={() => (rate = r)}>×{r}</Btn>
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    numbers from
    {#each SOURCES as src (src)}
      <Btn pressed={source === src} onclick={() => (source = src)}>{src}</Btn>
    {/each}
    {#if source === "rule 30"}
      <span {...stylex.attrs(ui.right)}
        ><a href="/lab/automata?rule=30" {...stylex.attrs(ui.blue)}>rule 30 ↗</a
        > · capped at ×100</span
      >
    {/if}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span>
      n {n.toLocaleString("en")} · hits {hits.toLocaleString("en")} · π̂ =
      <span {...stylex.attrs(ui.fg)}
        >{Number.isFinite(est) ? est.toFixed(6) : "—"}</span
      >
    </span>
    <span {...stylex.attrs(ui.right)}>
      |π̂ − π| {Number.isFinite(est)
        ? Math.abs(est - Math.PI).toExponential(1)
        : "—"} ·
      <span {...stylex.attrs(ui.purple)}
        >σ/√n {n ? (SIGMA[mode] / Math.sqrt(n)).toExponential(1) : "—"}</span
      >
    </span>
  </div>
</div>
<p {...stylex.attrs(ui.note)}>
  {mode === "darts"
    ? "The quarter circle covers π/4 of the square, so 4 times hits divided by n estimates π."
    : "A needle matching the line spacing crosses a line with probability 2/π, so 2n divided by hits estimates π."}
</p>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { solve } from "./challenge";
  import { onScreen } from "./onscreen";
  import { fit, still, ui } from "./ui";
  import { explicit, psi, Z, zeros, zeta, type Cx } from "./zeta";
  import { color } from "$lib/tokens.stylex";

  const TMAX = 60;
  const XMAX = 60;
  // Zeros up to height 250: enough for the explicit formula to trace the staircase.
  const ALL = zeros(250);
  const SHOWN = ALL.filter((g) => g <= TMAX);

  let mode = $state<"spiral" | "primes">("spiral");
  let sigma = $state(0.5);
  let t = $state(0);
  let playing = $state(false);
  let k = $state(10);
  let canvas: HTMLCanvasElement | undefined = $state();
  let strip: HTMLCanvasElement | undefined = $state();

  const here = $derived(zeta(sigma, t));
  const size = $derived(Math.hypot(...here));
  $effect(() => {
    if (Math.abs(sigma - 0.5) < 1e-9 && t > 10 && size < 0.02)
      solve("/lab/zeta");
  });

  onMount(() => {
    playing = !still();
  });

  // Sweep t upward, then start over.
  $effect(() => {
    if (!playing || mode !== "spiral" || !canvas) return;
    const vis = onScreen(canvas);
    let raf = requestAnimationFrame(function frame() {
      if (vis.on) t = t >= TMAX ? 0 : Math.min(TMAX, t + 0.06);
      raf = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  // The curve ζ(σ + iu) for u from 0 to t.
  const path = $derived.by(() => {
    const pts: Cx[] = [];
    for (let u = 0; u <= t; u += 0.04) pts.push(zeta(sigma, u));
    pts.push(here);
    return pts;
  });

  $effect(() => {
    if (!canvas) return;
    const { ctx, W, H } = fit(canvas);
    ctx.clearRect(0, 0, W, H);
    if (mode === "spiral") {
      // The plane from about −2 to 4 across: ζ on the critical line circles back to 0.
      const k = W / 6.5;
      const X = (re: number) => W * 0.32 + re * k;
      const Y = (im: number) => H / 2 - im * k;
      ctx.strokeStyle = "#21262d";
      ctx.beginPath();
      ctx.moveTo(0, Y(0));
      ctx.lineTo(W, Y(0));
      ctx.moveTo(X(0), 0);
      ctx.lineTo(X(0), H);
      ctx.stroke();
      ctx.strokeStyle = "#4493f8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      path.forEach(([a, b], i) =>
        i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)),
      );
      ctx.stroke();
      ctx.strokeStyle = "#d29922";
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(here[0]), Y(here[1]));
      ctx.stroke();
      ctx.fillStyle = "#d29922";
      ctx.beginPath();
      ctx.arc(X(here[0]), Y(here[1]), 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "#3fb950";
      ctx.fillRect(X(0) - 2, Y(0) - 2, 4, 4);
    } else {
      // ψ(x) and the explicit formula with the first k zeros.
      const yMax = XMAX * 1.1;
      const X = (x: number) => (x / XMAX) * W;
      const Y = (y: number) => H - 6 - (y / yMax) * (H - 12);
      ctx.strokeStyle = "#21262d";
      for (let g = 10; g < XMAX; g += 10) {
        ctx.beginPath();
        ctx.moveTo(X(g), 0);
        ctx.lineTo(X(g), H);
        ctx.stroke();
      }
      ctx.strokeStyle = "#e6edf3";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= W; px++) {
        const x = (px / W) * XMAX;
        const y = Y(psi(x));
        if (px) ctx.lineTo(px, y);
        else ctx.moveTo(px, y);
      }
      ctx.stroke();
      const gs = ALL.slice(0, k);
      ctx.strokeStyle = "#d29922";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let px = 1; px <= W; px++) {
        const x = 1.05 + (px / W) * (XMAX - 1.05);
        const y = Y(explicit(x, gs));
        if (px > 1) ctx.lineTo(X(x), y);
        else ctx.moveTo(X(x), y);
      }
      ctx.stroke();
    }
  });

  // Z(t) along the critical line: it crosses zero exactly at the zeros.
  $effect(() => {
    if (!strip || mode !== "spiral") return;
    const { ctx, W, H } = fit(strip);
    ctx.clearRect(0, 0, W, H);
    const X = (u: number) => (u / TMAX) * W;
    const Y = (v: number) =>
      H / 2 - Math.max(-1, Math.min(1, v / 4)) * (H / 2 - 4);
    ctx.fillStyle = "#21262d";
    ctx.fillRect(0, H / 2, W, 0.5);
    ctx.strokeStyle = "#a371f7";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let px = 0; px <= W; px++) {
      const u = Math.max(5, (px / W) * TMAX);
      if (px) ctx.lineTo(px, Y(Z(u)));
      else ctx.moveTo(px, Y(Z(u)));
    }
    ctx.stroke();
    ctx.fillStyle = "#3fb950";
    for (const g of SHOWN) ctx.fillRect(X(g) - 1, H / 2 - 4, 2, 8);
    ctx.fillStyle = "#d29922";
    ctx.fillRect(X(t) - 0.5, 0, 1, H);
  });

  const f = (v: number) =>
    Math.abs(v) < 5e-4 ? "0.000" : v.toFixed(3).replace("-", "−");
  const nearest = $derived(
    SHOWN.reduce(
      (a, g) => (Math.abs(g - t) < Math.abs(a - t) ? g : a),
      SHOWN[0],
    ),
  );

  const s = stylex.create({
    canvas: { aspectRatio: "4 / 3", backgroundColor: color["--color-bg"] },
    strip: {
      display: "block",
      width: "100%",
      height: 56,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <canvas
    bind:this={canvas}
    aria-label={mode === "spiral"
      ? "The path of zeta of sigma plus i t in the complex plane as t grows."
      : "Chebyshev's psi function as a staircase, and Riemann's explicit formula built from zeros."}
    {...stylex.attrs(ui.canvas, s.canvas)}
  ></canvas>
  {#if mode === "spiral"}
    <canvas
      bind:this={strip}
      aria-label="Z of t along the critical line, with its zeros marked in green."
      {...stylex.attrs(s.strip)}
    ></canvas>
  {/if}
  <div {...stylex.attrs(ui.strip)}>
    <Btn pressed={mode === "spiral"} onclick={() => (mode = "spiral")}
      >ζ(σ + it)</Btn
    >
    <Btn pressed={mode === "primes"} onclick={() => (mode = "primes")}
      >primes from zeros</Btn
    >
    {#if mode === "spiral"}
      <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
      <Btn
        pressed={playing}
        label={playing ? "pause" : "play"}
        onclick={() => (playing = !playing)}
      >
        <span {...stylex.attrs(playing && ui.green)}>{playing ? "●" : "○"}</span
        >
        {playing ? "pause" : "play"}
      </Btn>
      <Btn
        onclick={() => {
          playing = false;
          sigma = 0.5;
          t = nearest;
        }}>jump to zero</Btn
      >
    {/if}
  </div>
  {#if mode === "spiral"}
    <div {...stylex.attrs(ui.strip)}>
      <span {...stylex.attrs(ui.slider)}>
        σ
        <Slider
          bind:value={sigma}
          min={0.05}
          max={0.95}
          step={0.05}
          label="real part sigma"
        />
        <span {...stylex.attrs(ui.fg)}>{sigma.toFixed(2)}</span>
      </span>
      <span {...stylex.attrs(ui.slider)}>
        t
        <Slider
          bind:value={t}
          min={0}
          max={TMAX}
          step={0.01}
          label="imaginary part t"
          oninput={() => (playing = false)}
        />
        <span {...stylex.attrs(ui.fg)}>{t.toFixed(2)}</span>
      </span>
    </div>
    <div {...stylex.attrs(ui.strip)}>
      <span
        >ζ({sigma.toFixed(2)} + {t.toFixed(2)}i) =
        <span {...stylex.attrs(ui.orange)}
          >{f(here[0])} {here[1] < 0 ? "−" : "+"} {f(Math.abs(here[1]))}i</span
        ></span
      >
      <span {...stylex.attrs(ui.right)}
        >|ζ| = <span {...stylex.attrs(size < 0.02 ? ui.green : ui.fg)}
          >{size.toFixed(4)}</span
        ></span
      >
    </div>
  {:else}
    <div {...stylex.attrs(ui.strip)}>
      <span {...stylex.attrs(ui.slider)}>
        zeros
        <Slider
          bind:value={k}
          min={0}
          max={ALL.length}
          label="number of zeros used"
        />
        <span {...stylex.attrs(ui.fg)}>{k}</span>
      </span>
      <span {...stylex.attrs(ui.right)}
        ><span {...stylex.attrs(ui.fg)}>—</span> ψ(x) ·
        <span {...stylex.attrs(ui.orange)}>—</span>
        {k}
        {k === 1 ? "zero" : "zeros"}{k
          ? `, γ ≤ ${ALL[k - 1].toFixed(1)}`
          : ""}</span
      >
    </div>
  {/if}
</div>

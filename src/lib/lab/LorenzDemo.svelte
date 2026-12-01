<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { onScreen } from "./onscreen";
  import { color, font } from "$lib/tokens.stylex";
  import Btn from "./Btn.svelte";
  import { solve } from "./challenge";
  import Slider from "./Slider.svelte";
  import {
    CLASSIC,
    distance,
    lorenzStep,
    type Params,
    type Vec3,
  } from "./lorenz";

  const DT = 0.005;
  const GAPS = [1e-3, 1e-6, 1e-9];
  const PRESETS: { label: string; rho: number; note: string }[] = [
    { label: "ρ 0.5", rho: 0.5, note: "everything dies down to rest" },
    { label: "ρ 10", rho: 10, note: "settles on one of two fixed points" },
    { label: "ρ 20", rho: 20, note: "spirals for a while, then settles" },
    { label: "ρ 28", rho: 28, note: "chaos: never settles, never repeats" },
  ];

  let k: Params = $state({ ...CLASSIC });
  let gap = $state(1);
  let cloud = $state(false);
  let running = $state(false);
  let t = $state(0);
  let d = $state(GAPS[1]);
  let log: number[] = $state([]);
  let canvas: HTMLCanvasElement | undefined = $state();
  let plot: HTMLCanvasElement | undefined = $state();

  let a: Vec3 = [1, 1, 1];
  let b: Vec3 = [1 + GAPS[1], 1, 1];
  let swarm: Vec3[] = [];

  function reset() {
    a = [1, 1, 1];
    b = [1 + GAPS[gap], 1, 1];
    // A tiny ball of 300 starts, all within 0.001 of each other.
    swarm = Array.from({ length: 300 }, () => [
      1 + (Math.random() - 0.5) * 1e-3,
      1 + (Math.random() - 0.5) * 1e-3,
      1 + (Math.random() - 0.5) * 1e-3,
    ]);
    t = 0;
    d = GAPS[gap];
    log = [];
    const ctx = canvas?.getContext("2d");
    ctx?.clearRect(0, 0, canvas!.width, canvas!.height);
  }

  onMount(() => {
    reset();
    running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // Chaos sets in near ρ ≈ 24.74.
  $effect(() => {
    if (k.rho >= 24.7 && k.rho <= 24.8) solve("/lab/lorenz");
  });

  // Restart whenever the experiment changes.
  $effect(() => {
    void [k.sigma, k.rho, k.beta, gap, cloud];
    reset();
  });

  $effect(() => {
    if (!running || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // x–z projection: x spans about ±22, z about 0..50.
    const scale = Math.min(W / 50, H / 56);
    const X = (p: Vec3) => W / 2 + p[0] * scale;
    const Y = (p: Vec3) => H - 6 - p[2] * scale;
    let raf = 0;
    const vis = onScreen(canvas);

    const frame = () => {
      if (!vis.on) {
        raf = requestAnimationFrame(frame);
        return;
      }
      // Fade old trails a little each frame.
      ctx.fillStyle = "rgba(13, 17, 23, 0.018)";
      ctx.fillRect(0, 0, W, H);
      if (cloud) {
        ctx.fillStyle = "#a371f7";
        for (let i = 0; i < swarm.length; i++) {
          for (let s = 0; s < 3; s++) swarm[i] = lorenzStep(swarm[i], DT, k);
          ctx.fillRect(X(swarm[i]) - 1, Y(swarm[i]) - 1, 2, 2);
        }
        t += 3 * DT;
      } else {
        for (const [p, c] of [
          [a, "#4493f8"],
          [b, "#d29922"],
        ] as const) {
          ctx.strokeStyle = c;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          let q = p;
          ctx.moveTo(X(q), Y(q));
          for (let s = 0; s < 4; s++) {
            q = lorenzStep(q, DT, k);
            ctx.lineTo(X(q), Y(q));
          }
          ctx.stroke();
          if (p === a) a = q;
          else b = q;
        }
        t += 4 * DT;
        d = distance(a, b);
        log = [...log.slice(-299), Math.log10(Math.max(d, 1e-12))];
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  // The distance plot: on a log scale, exponential growth is a straight line.
  $effect(() => {
    if (!plot) return;
    const ctx = plot.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    plot.width = plot.clientWidth * dpr;
    plot.height = plot.clientHeight * dpr;
    const W = plot.clientWidth;
    const H = plot.clientHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const yOf = (v: number) => H - ((v + 12) / 14) * H; // 1e-12 .. 1e2
    ctx.fillStyle = "#21262d";
    for (let e = -12; e <= 2; e += 3) ctx.fillRect(0, yOf(e), W, 0.5);
    ctx.strokeStyle = "#e6edf3";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    log.forEach((v, i) => {
      const x = (i / 299) * W;
      if (i) ctx.lineTo(x, yOf(v));
      else ctx.moveTo(x, yOf(v));
    });
    ctx.stroke();
  });

  const s = stylex.create({
    frame: {
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      overflow: "hidden",
    },
    canvas: { display: "block", width: "100%", aspectRatio: "4 / 3" },
    plot: {
      display: "block",
      width: "100%",
      height: 56,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    strip: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: 2,
      rowGap: 4,
      minHeight: 32,
      paddingBlock: 4,
      paddingInline: 6,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
      fontVariantNumeric: "tabular-nums",
    },
    sep: { paddingInline: 4, color: color["--color-border-strong"] },
    right: { marginLeft: "auto" },
    blue: { color: color["--color-link"] },
    orange: { color: color["--color-orange"] },
    dotOn: { color: color["--color-green"] },
    slider: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      paddingInline: 6,
      color: color["--color-muted"],
    },
    val: {
      display: "inline-block",
      minWidth: "4ch",
      color: color["--color-fg"],
    },
    note: {
      marginTop: 8,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
    },
  });

  const regime = $derived(
    k.rho < 1
      ? PRESETS[0].note
      : k.rho < 13.93
        ? PRESETS[1].note
        : k.rho < 24.74
          ? PRESETS[2].note
          : PRESETS[3].note,
  );
</script>

<div {...stylex.attrs(s.frame)}>
  <canvas
    bind:this={canvas}
    aria-label="Lorenz system, x against z. Two trajectories start almost together."
    {...stylex.attrs(s.canvas)}
  ></canvas>
  {#if !cloud}
    <canvas
      bind:this={plot}
      aria-label="Distance between the two trajectories on a log scale."
      {...stylex.attrs(s.plot)}
    ></canvas>
  {/if}

  <div {...stylex.attrs(s.strip)}>
    <Btn
      pressed={running}
      label={running ? "pause" : "play"}
      onclick={() => (running = !running)}
    >
      <span {...stylex.attrs(running && s.dotOn)}>{running ? "●" : "○"}</span>
      {running ? "pause" : "play"}
    </Btn>
    <Btn onclick={reset}>reset</Btn>
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn pressed={!cloud} onclick={() => (cloud = false)}>two runs</Btn>
    <Btn pressed={cloud} onclick={() => (cloud = true)}>cloud of 300</Btn>
    <span {...stylex.attrs(s.right)}>
      t {t.toFixed(1)}
      {#if !cloud}
        · <span {...stylex.attrs(s.blue)}>●</span><span
          {...stylex.attrs(s.orange)}>●</span
        >
        apart {d < 0.01 ? d.toExponential(0) : d.toFixed(2)}
      {/if}
    </span>
  </div>

  <div {...stylex.attrs(s.strip)}>
    {#if !cloud}
      start gap
      {#each GAPS as g, i (g)}
        <Btn pressed={gap === i} onclick={() => (gap = i)}
          >{g.toExponential(0)}</Btn
        >
      {/each}
      <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    {/if}
    {#each PRESETS as p (p.label)}
      <Btn
        pressed={k.rho === p.rho}
        onclick={() => (k = { ...CLASSIC, rho: p.rho })}>{p.label}</Btn
      >
    {/each}
  </div>

  <div {...stylex.attrs(s.strip)}>
    {#each [{ key: "sigma", sym: "σ", min: 1, max: 20, step: 0.1, dp: 1 }, { key: "rho", sym: "ρ", min: 0, max: 40, step: 0.1, dp: 1 }, { key: "beta", sym: "β", min: 0.5, max: 5, step: 0.01, dp: 2 }] as const as p (p.key)}
      <span {...stylex.attrs(s.slider)}>
        <span aria-hidden="true">{p.sym}</span>
        <Slider
          bind:value={k[p.key]}
          min={p.min}
          max={p.max}
          step={p.step}
          label={p.key}
        />
        <span {...stylex.attrs(s.val)}>{k[p.key].toFixed(p.dp)}</span>
      </span>
    {/each}
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(s.note)}>
  ρ = {k.rho.toFixed(1)}: {regime}
</p>

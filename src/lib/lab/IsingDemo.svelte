<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import { solve } from "./challenge";
  import { query, setQuery } from "./url";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import {
    energy,
    magnetisation,
    onsager,
    spins,
    sweep,
    TC,
    wolff,
  } from "./ising";
  import { onScreen } from "./onscreen";
  import { mulberry32 } from "./rng";
  import { fit, still, ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  const N = 128;
  const TS = [
    { label: "T 1.5", T: 1.5 },
    { label: "T꜀", T: +TC.toFixed(3) },
    { label: "T 3.5", T: 3.5 },
  ];
  const rand = mulberry32(Date.now());

  let T = $state(+TC.toFixed(3));
  let running = $state(false);
  let sweeps = $state(0);
  let m = $state(0);
  let e = $state(0);
  let canvas: HTMLCanvasElement | undefined = $state();
  let plot: HTMLCanvasElement | undefined = $state();
  let algo = $state<"metropolis" | "wolff">("metropolis");
  let grid = spins(N, true, rand);
  let history: number[] = [];
  // Only redraw when something changed, so a paused demo costs nothing.
  let dirty = true;
  let fromRandom = true;
  let ready = $state(false);

  function restart(hot: boolean) {
    grid = spins(N, hot, rand);
    sweeps = 0;
    history = [];
    fromRandom = hot;
    dirty = true;
  }

  onMount(() => {
    running = !still();
    const t = Number(query().get("T"));
    if (t >= 0.5 && t <= 5) T = t;
    if (query().get("algo") === "wolff") algo = "wolff";
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready)
      setQuery({
        T: T === +TC.toFixed(3) ? null : String(T),
        algo: algo === "wolff" ? "wolff" : null,
      });
  });
  $effect(() => {
    void T;
    dirty = true;
  });
  $effect(() => {
    if (fromRandom && T < TC && Math.abs(m) > 0.95) solve("/lab/ising");
  });

  // Drag on the grid to paint up spins; hold shift to paint down.
  let painting = false;
  function paint(e: PointerEvent) {
    if (!painting || !canvas) return;
    const r = canvas.getBoundingClientRect();
    const cx = Math.floor(((e.clientX - r.left) / r.width) * N);
    const cy = Math.floor(((e.clientY - r.top) / r.height) * N);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++)
        grid[((cy + dy + N) % N) * N + ((cx + dx + N) % N)] = e.shiftKey
          ? -1
          : 1;
    fromRandom = false;
    m = magnetisation(grid);
    dirty = true;
  }

  $effect(() => {
    if (!canvas || !plot) return;
    const ctx = canvas.getContext("2d")!;
    canvas.width = canvas.height = N;
    const img = ctx.createImageData(N, N);
    const pl = fit(plot);
    const vis = onScreen(canvas);
    let raf = 0;
    const frame = () => {
      if (vis.on && running) {
        if (algo === "wolff")
          for (let flipped = 0; flipped < N * N; )
            flipped += wolff(grid, N, T, rand);
        else sweep(grid, N, T, rand);
        sweeps++;
        dirty = true;
        m = magnetisation(grid);
        if (sweeps % 4 === 0) e = energy(grid, N);
        history = [...history.slice(-399), Math.abs(m)];
      }
      if (!dirty || !vis.on) {
        raf = requestAnimationFrame(frame);
        return;
      }
      dirty = false;
      for (let i = 0; i < N * N; i++) {
        const up = grid[i] > 0;
        img.data[i * 4] = up ? 230 : 13;
        img.data[i * 4 + 1] = up ? 237 : 17;
        img.data[i * 4 + 2] = up ? 243 : 23;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);

      pl.ctx.clearRect(0, 0, pl.W, pl.H);
      const yOf = (v: number) => pl.H - 4 - v * (pl.H - 8);
      // Onsager's exact answer for an infinite lattice, as a target line.
      pl.ctx.fillStyle = "#a371f7";
      pl.ctx.fillRect(0, yOf(onsager(T)), pl.W, 1);
      pl.ctx.strokeStyle = "#e6edf3";
      pl.ctx.lineWidth = 1.2;
      pl.ctx.beginPath();
      history.forEach((v, i) =>
        i ? pl.ctx.lineTo((i / 399) * pl.W, yOf(v)) : pl.ctx.moveTo(0, yOf(v)),
      );
      pl.ctx.stroke();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  const phase = $derived(
    Math.abs(T - TC) < 0.05
      ? "near the critical point, with clusters at every scale"
      : T < TC
        ? "ordered phase, where aligned spins form large domains"
        : "disordered phase, where thermal noise keeps spins mixed",
  );

  const s = stylex.create({
    canvas: {
      aspectRatio: "1",
      backgroundColor: color["--color-bg"],
      cursor: "crosshair",
      touchAction: "none",
    },
    plot: {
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
    onpointerdown={(e) => {
      painting = true;
      canvas!.setPointerCapture(e.pointerId);
      paint(e);
    }}
    onpointermove={paint}
    onpointerup={() => (painting = false)}
    aria-label="{N} by {N} grid of spins where white is up and dark is down. Drag to paint up spins, shift-drag for down."
    {...stylex.attrs(ui.canvas, ui.pixel, s.canvas)}
  ></canvas>
  <canvas
    bind:this={plot}
    aria-label="Absolute magnetisation over time, with Onsager's exact value as a purple line."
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
    <Btn onclick={() => restart(true)}>random</Btn>
    <Btn onclick={() => restart(false)}>all up</Btn>
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    <Btn pressed={algo === "metropolis"} onclick={() => (algo = "metropolis")}
      >metropolis</Btn
    >
    <Btn pressed={algo === "wolff"} onclick={() => (algo = "wolff")}>wolff</Btn>
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    {#each TS as p (p.label)}
      <Btn pressed={T === p.T} onclick={() => (T = p.T)}>{p.label}</Btn>
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span {...stylex.attrs(ui.slider)}>
      T
      <Slider
        bind:value={T}
        min={0.5}
        max={5}
        step={0.001}
        label="temperature"
      />
      <span {...stylex.attrs(ui.fg)}>{T.toFixed(3)}</span>
    </span>
    <span {...stylex.attrs(ui.right)}>
      sweep {sweeps} · |m|
      <span {...stylex.attrs(ui.fg)}>{Math.abs(m).toFixed(3)}</span>
      ·
      <span {...stylex.attrs(ui.purple)}>onsager {onsager(T).toFixed(3)}</span>
      · e {e.toFixed(3)}
    </span>
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>
  T/T꜀ = {(T / TC).toFixed(3)}, {phase}.
</p>

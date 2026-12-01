<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import { solve } from "./challenge";
  import { query, setQuery } from "./url";
  import Btn from "./Btn.svelte";
  import { onScreen } from "./onscreen";
  import { bobs, energy, step, type Integrator, type S } from "./pendulum";
  import { fit, still, ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  const RUNS: { how: Integrator; label: string; c: string }[] = [
    { how: "euler", label: "euler", c: "#d29922" },
    { how: "symplectic", label: "midpoint", c: "#a371f7" },
    { how: "rk4", label: "rk4", c: "#4493f8" },
  ];
  const STARTS = [
    { label: "gentle", s: [0.4, 0.6, 0, 0] as S },
    { label: "wild", s: [2, 2.5, 0, 0] as S },
  ];
  const DTS = [0.002, 0.005, 0.01, 0.02];

  let mode = $state<"methods" | "chaos">("methods");
  let start = $state(1);
  let dt = $state(0.01);
  let running = $state(false);
  let t = $state(0);
  let drift: number[] = $state([0, 0, 0]);
  let gap = $state(1e-6);
  let canvas: HTMLCanvasElement | undefined = $state();
  let plot: HTMLCanvasElement | undefined = $state();
  let history: number[][] = [];
  // A start set by dragging the bobs; `start = -1` means use it.
  let custom: S | null = $state(null);
  let shown = $state([true, true, true]);
  let worst = 0; // largest twin gap since the last reset
  let ready = $state(false);

  let states: S[] = [];
  let hows: Integrator[] = [];
  let e0 = 0;

  function reset() {
    const s0 = start < 0 && custom ? custom : STARTS[start].s;
    worst = 0;
    if (mode === "methods") {
      states = RUNS.map(() => [...s0] as S);
      hows = RUNS.map((r) => r.how);
    } else {
      states = [[...s0] as S, [s0[0] + 1e-6, s0[1], s0[2], s0[3]] as S];
      hows = ["rk4", "rk4"];
    }
    e0 = energy(s0);
    t = 0;
    drift = [0, 0, 0];
    gap = 1e-6;
    history = [];
    trails = states.map(() => []);
  }
  let trails: [number, number][][] = [];

  onMount(() => {
    running = !still();
    const q = query().get("start")?.split(",").map(Number);
    if (q?.length === 2 && q.every(Number.isFinite)) {
      custom = [q[0], q[1], 0, 0];
      start = -1;
    }
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready)
      setQuery({
        start:
          start < 0 && custom
            ? custom
                .slice(0, 2)
                .map((v) => v.toFixed(3))
                .join(",")
            : null,
      });
  });
  $effect(() => {
    void [mode, start, dt, custom];
    reset();
  });

  // Drag a bob to choose the starting angles; the pendulum restarts from rest there.
  let grab: 0 | 1 | -1 = -1;
  function geometry() {
    const W = canvas!.clientWidth;
    const H = canvas!.clientHeight;
    const scale = Math.min(W, H) / 4.6;
    return { ox: W / 2, oy: H / 2 - 0.1 * scale, scale };
  }
  function at(e: PointerEvent) {
    const r = canvas!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function onDown(e: PointerEvent) {
    const { ox, oy, scale } = geometry();
    const [px, py] = at(e);
    const [x1, y1, x2, y2] = bobs(states[0]);
    const d1 = Math.hypot(px - (ox + x1 * scale), py - (oy + y1 * scale));
    const d2 = Math.hypot(px - (ox + x2 * scale), py - (oy + y2 * scale));
    if (Math.min(d1, d2) > 24) return;
    grab = d2 < d1 ? 1 : 0;
    canvas!.setPointerCapture(e.pointerId);
  }
  function onDrag(e: PointerEvent) {
    if (grab < 0) return;
    const { ox, oy, scale } = geometry();
    const [px, py] = at(e);
    const [t1, t2] = custom ?? states[0];
    if (grab === 0) {
      custom = [Math.atan2(px - ox, py - oy), t2, 0, 0];
    } else {
      const x1 = ox + Math.sin(t1) * scale;
      const y1 = oy + Math.cos(t1) * scale;
      custom = [t1, Math.atan2(px - x1, py - y1), 0, 0];
    }
    start = -1;
  }

  $effect(() => {
    if (!canvas || !plot) return;
    const { ctx, W, H } = fit(canvas);
    const pl = fit(plot);
    const scale = Math.min(W, H) / 4.6;
    const ox = W / 2;
    const oy = H / 2 - 0.1 * scale;
    const vis = onScreen(canvas);
    let raf = 0;
    const colours =
      mode === "methods" ? RUNS.map((r) => r.c) : ["#4493f8", "#d29922"];

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      states.forEach((s, i) => {
        if (mode === "methods" && !shown[i]) return;
        const [x1, y1, x2, y2] = bobs(s);
        const trail = trails[i];
        ctx.strokeStyle = colours[i];
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        trail.forEach(([x, y], k) =>
          k
            ? ctx.lineTo(ox + x * scale, oy + y * scale)
            : ctx.moveTo(ox + x * scale, oy + y * scale),
        );
        ctx.stroke();
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + x1 * scale, oy + y1 * scale);
        ctx.lineTo(ox + x2 * scale, oy + y2 * scale);
        ctx.stroke();
        ctx.fillStyle = colours[i];
        for (const [x, y] of [
          [x1, y1],
          [x2, y2],
        ]) {
          ctx.beginPath();
          ctx.arc(ox + x * scale, oy + y * scale, 4, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#6e7681";
      ctx.fillRect(ox - 2, oy - 2, 4, 4);

      // log₁₀ of energy error (or of the twins' distance), from 1e-10 to 1e2.
      pl.ctx.clearRect(0, 0, pl.W, pl.H);
      const yOf = (v: number) => pl.H - ((v + 10) / 12) * pl.H;
      pl.ctx.fillStyle = "#21262d";
      pl.ctx.font = "9px ui-monospace, monospace";
      for (let e = -10; e <= 2; e += 2) {
        pl.ctx.fillStyle = "#21262d";
        pl.ctx.fillRect(0, yOf(e), pl.W, 0.5);
        if (e > -10 && e % 4 === 2) {
          pl.ctx.fillStyle = "#6e7681";
          pl.ctx.fillText(`1e${e}`, 4, yOf(e) - 2);
        }
      }
      const lines = mode === "methods" ? 3 : 1;
      for (let j = 0; j < lines; j++) {
        if (mode === "methods" && !shown[j]) continue;
        pl.ctx.strokeStyle = mode === "methods" ? colours[j] : "#e6edf3";
        pl.ctx.lineWidth = 1.2;
        pl.ctx.beginPath();
        history.forEach((h, i) => {
          const x = (i / 599) * pl.W;
          const y = yOf(Math.max(-10, Math.min(2, h[j])));
          if (i) pl.ctx.lineTo(x, y);
          else pl.ctx.moveTo(x, y);
        });
        pl.ctx.stroke();
      }
    };

    const frame = () => {
      if (vis.on && running) {
        const n = Math.max(1, Math.round(1 / 60 / dt));
        for (let k = 0; k < n; k++)
          states = states.map((s, i) => step(s, dt, hows[i]));
        t += n * dt;
        states.forEach((s, i) => {
          const b = bobs(s);
          trails[i] = [...trails[i].slice(-240), [b[2], b[3]]];
        });
        if (mode === "methods") {
          drift = states.map((s) => energy(s) - e0);
          history = [
            ...history.slice(-599),
            drift.map((d) => Math.log10(Math.abs(d) + 1e-12)),
          ];
        } else {
          const [a, b] = states;
          gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
          worst = Math.max(worst, gap);
          if (start < 0 && t >= 30 && worst < 0.01) solve("/lab/pendulum");
          history = [...history.slice(-599), [Math.log10(gap + 1e-12)]];
        }
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  const fmt = (d: number) =>
    Math.abs(d) < 1e-3 ? d.toExponential(0) : d.toFixed(3);

  const s = stylex.create({
    canvas: {
      aspectRatio: "4 / 3",
      backgroundColor: color["--color-bg"],
      touchAction: "none",
      cursor: "grab",
    },
    plot: {
      display: "block",
      width: "100%",
      height: 64,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <canvas
    bind:this={canvas}
    onpointerdown={onDown}
    onpointermove={onDrag}
    onpointerup={() => (grab = -1)}
    aria-label="Double pendulums swinging from one pivot."
    {...stylex.attrs(ui.canvas, s.canvas)}
  ></canvas>
  <canvas
    bind:this={plot}
    aria-label={mode === "methods"
      ? "Log-scale plot of energy error for each integrator."
      : "Log-scale plot of the distance between the twin pendulums."}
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
    <Btn pressed={mode === "methods"} onclick={() => (mode = "methods")}
      >three integrators</Btn
    >
    <Btn pressed={mode === "chaos"} onclick={() => (mode = "chaos")}
      >twins 1e-6 apart</Btn
    >
    <span {...stylex.attrs(ui.right)}>t = {t.toFixed(1)} s</span>
  </div>
  <div {...stylex.attrs(ui.strip)}>
    {#if start < 0}<Btn pressed onclick={() => {}}>dragged</Btn>{/if}
    {#each STARTS as st, i (st.label)}
      <Btn pressed={start === i} onclick={() => (start = i)}>{st.label}</Btn>
    {/each}
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    dt
    {#each DTS as d (d)}
      <Btn pressed={dt === d} onclick={() => (dt = d)}>{d}</Btn>
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    {#if mode === "methods"}
      ΔE
      {#each RUNS as r, i (r.how)}
        <button
          type="button"
          aria-pressed={shown[i]}
          title="show or hide {r.label}"
          onclick={() => (shown[i] = !shown[i])}
          style="color: {r.c}; padding-inline: 6px; cursor: pointer; opacity: {shown[
            i
          ]
            ? 1
            : 0.35}">{shown[i] ? "●" : "○"} {r.label} {fmt(drift[i])} J</button
        >
      {/each}
    {:else}
      <span>
        <span {...stylex.attrs(ui.blue)}>●</span><span
          {...stylex.attrs(ui.orange)}>●</span
        >
        started 1e-6 rad apart · now {gap < 0.01
          ? gap.toExponential(0)
          : gap.toFixed(2)} rad
      </span>
    {/if}
  </div>
</div>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { color, font } from "$lib/tokens.stylex";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { dft, error, resample, SHAPES, tip, type Pt } from "./fourier";
  import { onScreen } from "./onscreen";

  const N = 256; // points per drawing, so up to 256 circles
  const SAMPLES = 600; // resolution of the traced curve
  const SPEEDS = [0.5, 1, 2];
  const NAMES = Object.keys(SHAPES);

  let shape = $state("heart");
  let custom: Pt[] | null = $state(null);
  let m = $state(12);
  let playing = $state(false);
  let showCircles = $state(true);
  let speed = $state(1);
  let t = $state(0);
  let raw: Pt[] | null = $state(null); // the stroke being drawn
  let canvas: HTMLCanvasElement | undefined = $state();
  let size = $state({ w: 0, h: 0 });

  const pts = $derived(
    resample(shape === "yours" && custom ? custom : SHAPES[shape](), N),
  );
  const terms = $derived(dft(pts));
  const curve = $derived(
    Array.from({ length: SAMPLES + 1 }, (_, i) => tip(terms, m, i / SAMPLES)),
  );
  const off = $derived(error(terms, m, pts));

  // The slider is logarithmic: the first few circles matter most.
  const slider = $derived(Math.round((Math.log(m) / Math.log(N)) * 1000));
  const fromSlider = (v: number) => Math.max(1, Math.round(N ** (v / 1000)));

  onMount(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    playing = !still;
    if (still) t = 1;
    const ro = new ResizeObserver(() => {
      if (canvas) size = { w: canvas.clientWidth, h: canvas.clientHeight };
    });
    ro.observe(canvas!);
    return () => ro.disconnect();
  });

  $effect(() => {
    if (!playing || !canvas) return;
    const vis = onScreen(canvas);
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      // One loop takes 8 seconds at 1×.
      if (vis.on) t = (t + (dt * SPEEDS[speed]) / 8) % 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  $effect(() => {
    if (!canvas || !size.w) return;
    const { w, h } = size;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = (Math.min(w, h) / 2) * 0.9;
    const X = (p: Pt) => w / 2 + p[0] * k;
    const Y = (p: Pt) => h / 2 + p[1] * k;
    const line = (path: Pt[], close = false) => {
      ctx.beginPath();
      path.forEach((p, i) =>
        i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p)),
      );
      if (close) ctx.closePath();
      ctx.stroke();
    };
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";

    if (raw) {
      ctx.strokeStyle = "#e6edf3";
      ctx.lineWidth = 2;
      line(raw);
      return;
    }

    // The original, faint, to compare against.
    ctx.strokeStyle = "#30363d";
    ctx.lineWidth = 1.5;
    line(pts, true);

    // What the circles have traced so far this loop.
    const upto = Math.floor(t * SAMPLES);
    ctx.strokeStyle = "#d29922";
    ctx.lineWidth = 2;
    line(curve.slice(0, upto + 1));

    if (showCircles) {
      let p: Pt = [0, 0];
      // Drawing hundreds of tiny circles is just noise; the tip still uses all of them.
      const drawn = Math.min(m, 80);
      for (let i = 0; i < drawn; i++) {
        const { freq, amp, phase } = terms[i];
        const a = 2 * Math.PI * freq * t + phase;
        const q: Pt = [p[0] + amp * Math.cos(a), p[1] + amp * Math.sin(a)];
        if (i > 0 || freq !== 0) {
          ctx.strokeStyle = "rgba(145, 152, 161, 0.22)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(X(p), Y(p), amp * k, 0, 2 * Math.PI);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(230, 237, 243, 0.55)";
        line([p, q]);
        p = q;
      }
    }
    const end = curve[upto];
    ctx.fillStyle = "#e6edf3";
    ctx.beginPath();
    ctx.arc(X(end), Y(end), 3, 0, 2 * Math.PI);
    ctx.fill();
  });

  // ---- drawing your own ----

  function toPt(e: PointerEvent): Pt {
    const k = (Math.min(size.w, size.h) / 2) * 0.9;
    return [(e.offsetX - size.w / 2) / k, (e.offsetY - size.h / 2) / k];
  }

  function onDown(e: PointerEvent) {
    canvas!.setPointerCapture(e.pointerId);
    raw = [toPt(e)];
  }

  function onMove(e: PointerEvent) {
    if (!raw) return;
    const p = toPt(e);
    const q = raw[raw.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01) raw = [...raw, p];
  }

  function onUp() {
    if (!raw) return;
    // A tap, or a scribble too short to be a shape, is ignored.
    if (raw.length > 8) {
      custom = raw;
      shape = "yours";
      t = 0;
      playing = true;
    }
    raw = null;
  }

  function choose(name: string) {
    shape = name;
    t = 0;
    playing = true;
  }

  const s = stylex.create({
    frame: {
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      backgroundColor: color["--color-bg"],
      overflow: "hidden",
    },
    canvas: {
      display: "block",
      width: "100%",
      aspectRatio: "16 / 10",
      cursor: "crosshair",
      touchAction: "none",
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
    sep: {
      paddingInline: 4,
      color: color["--color-border-strong"],
      userSelect: "none",
    },
    right: { marginLeft: "auto", paddingInline: 4, whiteSpace: "nowrap" },
    fg: { color: color["--color-fg"] },
    orange: { color: color["--color-orange"] },
    dotOn: { color: color["--color-green"] },
    count: {
      display: "inline-block",
      minWidth: "10ch",
      color: color["--color-fg"],
    },
  });
</script>

<div {...stylex.attrs(s.frame)}>
  <canvas
    bind:this={canvas}
    aria-label="spinning circles redrawing a shape. draw on it to make your own"
    onpointerdown={onDown}
    onpointermove={onMove}
    onpointerup={onUp}
    onpointercancel={onUp}
    {...stylex.attrs(s.canvas)}
  ></canvas>

  <div {...stylex.attrs(s.strip)}>
    <Btn
      pressed={playing}
      label={playing ? "pause" : "play"}
      onclick={() => (playing = !playing)}
    >
      <span {...stylex.attrs(playing && s.dotOn)}>{playing ? "●" : "○"}</span>
      {playing ? "pause" : "play"}
    </Btn>
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn label="fewer circles" onclick={() => (m = Math.max(1, m - 1))}>‹</Btn>
    <Slider
      value={slider}
      min={0}
      max={1000}
      label="number of circles"
      accent="#d29922"
      oninput={(v) => (m = fromSlider(v))}
    />
    <Btn label="more circles" onclick={() => (m = Math.min(N, m + 1))}>›</Btn>
    <span {...stylex.attrs(s.count)}>{m} circle{m === 1 ? "" : "s"}</span>
    <span {...stylex.attrs(s.right)}
      >off by <span {...stylex.attrs(s.orange)}>{(off * 100).toFixed(1)}%</span
      ></span
    >
  </div>

  <div {...stylex.attrs(s.strip)}>
    {#each NAMES as name (name)}
      <Btn pressed={shape === name} onclick={() => choose(name)}>{name}</Btn>
    {/each}
    {#if custom}
      <Btn pressed={shape === "yours"} onclick={() => choose("yours")}
        >yours</Btn
      >
    {/if}
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn pressed={showCircles} onclick={() => (showCircles = !showCircles)}
      >circles</Btn
    >
    <Btn title="speed" onclick={() => (speed = (speed + 1) % SPEEDS.length)}
      >{SPEEDS[speed]}×</Btn
    >
    <span {...stylex.attrs(s.right)}>or draw on it</span>
  </div>
</div>

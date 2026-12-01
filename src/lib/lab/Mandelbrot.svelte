<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import { query, setQuery } from "./url";
  import { orbit } from "./mandelbrot";
  import type { Done, Job } from "./mandelbrot.worker";

  const HOME = { x: -0.6, y: 0, span: 3.2 };
  // Screen y grows downward, so the imaginary part is -y throughout.
  const EXAMPLES = [
    { label: "c = 0", x: 0, y: 0, note: "stays at 0 forever" },
    { label: "c = −1", x: -1, y: 0, note: "bounces 0, −1, 0, −1…" },
    { label: "c = i", x: 0, y: -1, note: "falls into a 2-cycle" },
    { label: "c = 0.3", x: 0.3, y: 0, note: "lingers near 0, then escapes" },
    { label: "c = 1", x: 1, y: 0, note: "0, 1, 2, 5, 26… escapes" },
  ];

  let canvas: HTMLCanvasElement | undefined = $state();
  let view = $state({ ...HOME });
  let probe: { x: number; y: number } | null = $state(EXAMPLES[1]);
  let ready = $state(false);

  onMount(() => {
    const q = query();
    const [x, y, span] = ["x", "y", "span"].map((k) => Number(q.get(k) ?? NaN));
    if ([x, y, span].every(Number.isFinite) && span > 0) view = { x, y, span };
    tick().then(() => (ready = true));
  });

  // The zoom lives in the URL, so a copied link lands on the same spot.
  $effect(() => {
    if (!ready) return;
    const home =
      view.x === HOME.x && view.y === HOME.y && view.span === HOME.span;
    setQuery({
      x: home ? null : String(view.x),
      y: home ? null : String(view.y),
      span: home ? null : String(view.span),
    });
  });
  // More detail is needed the deeper you zoom.
  const max = $derived(Math.round(120 + 60 * Math.log2(HOME.span / view.span)));
  const pts = $derived(probe ? orbit(probe.x, probe.y, 80) : []);
  const escaped = $derived(
    pts.length > 0 && Math.hypot(...pts[pts.length - 1]) > 2,
  );

  /** Complex point → percent of the canvas, for the SVG overlay. */
  const px = (x: number) => ((x - view.x) / view.span + 0.5) * 100;
  const py = (y: number) => ((y - view.y) / view.span + 0.5) * 100;
  const fmt = (x: number, y: number) => {
    const im = -y;
    if (Math.abs(im) < 1e-9) return x.toFixed(3);
    return `${x.toFixed(3)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(3)}i`;
  };

  function toC(e: PointerEvent | MouseEvent) {
    const r = canvas!.getBoundingClientRect();
    return {
      x: view.x + (e.offsetX / r.width - 0.5) * view.span,
      y: view.y + (e.offsetY / r.height - 0.5) * view.span,
    };
  }

  // Rendering runs in a worker so deep zooms never block the page.
  let worker: Worker | null = null;
  let job = 0;
  let pending = false;
  let rendering = $state(false);

  function spawn() {
    const w = new Worker(new URL("./mandelbrot.worker.ts", import.meta.url), {
      type: "module",
    });
    w.onmessage = ({ data }: MessageEvent<Done>) => {
      if (data.id !== job || !canvas) return;
      pending = rendering = false;
      if (canvas.width !== data.size) canvas.width = canvas.height = data.size;
      canvas
        .getContext("2d")!
        .putImageData(new ImageData(data.pixels, data.size), 0, 0);
    };
    return w;
  }

  $effect(() => {
    if (!canvas) return;
    const { x, y, span } = view;
    const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    // A render still running is for a stale view: kill it rather than wait for it.
    if (pending || !worker) {
      worker?.terminate();
      worker = spawn();
    }
    pending = rendering = true;
    worker.postMessage({ id: ++job, x, y, span, max, size } satisfies Job);
  });

  $effect(() => () => worker?.terminate());

  function onKey(e: KeyboardEvent) {
    const step = view.span / 8;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => (view.x -= step),
      ArrowRight: () => (view.x += step),
      ArrowUp: () => (view.y -= step),
      ArrowDown: () => (view.y += step),
      "+": () => (view.span /= 2),
      "=": () => (view.span /= 2),
      "-": () => (view.span *= 2),
    };
    if (moves[e.key]) {
      e.preventDefault();
      moves[e.key]();
    }
  }

  function zoomAt(e: MouseEvent) {
    const c = toC(e);
    view = { x: c.x, y: c.y, span: view.span * (e.shiftKey ? 2 : 0.5) };
  }

  const s = stylex.create({
    stage: { position: "relative" },
    canvas: {
      display: "block",
      width: "100%",
      aspectRatio: "1",
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      cursor: "crosshair",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
      outlineOffset: 2,
    },
    overlay: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      overflow: "hidden",
      borderRadius: 8,
    },
    examples: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 },
    bar: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 6,
      marginTop: 8,
    },
    readout: {
      marginLeft: "auto",
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    panel: {
      marginTop: 14,
      padding: 14,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      lineHeight: 1.7,
      color: color["--color-muted"],
    },
    verdictIn: { color: color["--color-green"] },
    verdictOut: { color: color["--color-orange"] },
    steps: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))",
      columnGap: 12,
      marginTop: 8,
      color: color["--color-subtle"],
    },
    far: { color: color["--color-orange"] },
  });
</script>

<div {...stylex.attrs(s.stage)}>
  <canvas
    bind:this={canvas}
    tabindex="0"
    aria-label="Mandelbrot set. Move over it to trace a point's orbit. Click to zoom in, shift-click to zoom out, arrow keys to pan, plus and minus to zoom."
    onclick={zoomAt}
    onpointermove={(e) => (probe = toC(e))}
    onkeydown={onKey}
    {...stylex.attrs(s.canvas)}
  ></canvas>
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
    {...stylex.attrs(s.overlay)}
  >
    <!-- Past |z| = 2 an orbit can never come back. -->
    <ellipse
      cx={px(0)}
      cy={py(0)}
      rx={(2 / view.span) * 100}
      ry={(2 / view.span) * 100}
      fill="none"
      stroke="#9198a1"
      stroke-opacity="0.5"
      stroke-dasharray="1.5 1.5"
      vector-effect="non-scaling-stroke"
    />
    <polyline
      points={pts.map(([x, y]) => `${px(x)},${py(y)}`).join(" ")}
      fill="none"
      stroke={escaped ? "#d29922" : "#e6edf3"}
      stroke-width="1.2"
      stroke-opacity="0.85"
      vector-effect="non-scaling-stroke"
    />
    {#each pts.slice(0, 40) as [x, y], i (i)}
      <circle
        cx={px(x)}
        cy={py(y)}
        r={i === 0 ? 0.9 : 0.6}
        fill={i === 0 ? "#3fb950" : escaped ? "#d29922" : "#e6edf3"}
      />
    {/each}
  </svg>
</div>

<div {...stylex.attrs(s.examples)}>
  {#each EXAMPLES as ex (ex.label)}
    <Btn
      pressed={probe?.x === ex.x && probe?.y === ex.y}
      onclick={() => (probe = ex)}>{ex.label}</Btn
    >
  {/each}
</div>

{#if probe}
  <div aria-live="polite" {...stylex.attrs(s.panel)}>
    c = {fmt(probe.x, probe.y)} ·
    {#if escaped}
      <span {...stylex.attrs(s.verdictOut)}
        >escapes after {pts.length - 1} steps, so c is outside the set</span
      >
    {:else}
      <span {...stylex.attrs(s.verdictIn)}
        >still inside |z| ≤ 2 after {pts.length - 1} steps, so c is in the set</span
      >
    {/if}
    <div {...stylex.attrs(s.steps)}>
      {#each pts.slice(0, 12) as [x, y], i (i)}
        {@const far = x * x + y * y > 4}
        <span {...stylex.attrs(far && s.far)}>z{i} = {fmt(x, y)}</span>
      {/each}
    </div>
  </div>
{/if}

<div {...stylex.attrs(s.bar)}>
  <Btn onclick={() => (view.span /= 2)}>zoom in</Btn>
  <Btn onclick={() => (view.span *= 2)}>zoom out</Btn>
  <Btn onclick={() => (view = { ...HOME })}>reset</Btn>
  <span {...stylex.attrs(s.readout)}
    >×{(HOME.span / view.span).toFixed(0)} · {max} iterations · {rendering
      ? "rendering…"
      : "click to zoom"}</span
  >
</div>

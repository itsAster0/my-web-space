<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import { query, setQuery } from "./url";
  import { DEEPEST, fromDec, fromNum, orbit, toDec, toNum } from "./mandelbrot";
  import { solve } from "./challenge";
  import type { Done, Job } from "./mandelbrot.worker";

  const HOME = { x: -0.6, y: 0, span: 3.2 };
  // Screen y grows downward, so the imaginary part is -y throughout.
  const EXAMPLES = [
    { label: "c = 0", x: 0, y: 0, note: "stays at 0" },
    { label: "c = −1", x: -1, y: 0, note: "oscillates 0, −1, 0, −1…" },
    { label: "c = i", x: 0, y: -1, note: "enters a 2-cycle" },
    { label: "c = 0.3", x: 0.3, y: 0, note: "lingers near 0, then escapes" },
    { label: "c = 1", x: 1, y: 0, note: "0, 1, 2, 5, 26… escapes" },
  ];

  let canvas: HTMLCanvasElement | undefined = $state();
  let stage: HTMLElement | undefined = $state();
  let full = $state(false);
  // Height over width of the canvas; 1 inline, the screen's shape in fullscreen.
  let aspect = $state(1);
  // The centre is kept in fixed point so zooming never runs out of precision;
  // `view` is the same thing in doubles, for the overlay and the shallow renderer.
  let cre = $state(fromNum(HOME.x));
  let cim = $state(fromNum(HOME.y));
  let span = $state(HOME.span);
  const view = $derived({ x: toNum(cre), y: toNum(cim), span });
  const deep = $derived(span < 1e-12);
  let probe: { x: number; y: number } | null = $state(EXAMPLES[1]);
  let ready = $state(false);

  /** Move the centre by a complex offset given in doubles. */
  function shift(dx: number, dy: number) {
    cre += fromNum(dx);
    cim += fromNum(dy);
  }
  /** Scale the span by f, keeping the point at offset (ax, ay) from the centre fixed. */
  function zoom(f: number, ax = 0, ay = 0) {
    const next = Math.min(8, Math.max(DEEPEST, span * f));
    const g = next / span;
    shift(ax * (1 - g), ay * (1 - g));
    span = next;
  }
  function home() {
    cre = fromNum(HOME.x);
    cim = fromNum(HOME.y);
    span = HOME.span;
  }

  onMount(() => {
    const q = query();
    const [x, y] = [q.get("x"), q.get("y")].map((v) => (v ? fromDec(v) : null));
    const sp = Number(q.get("span") ?? NaN);
    if (x !== null && y !== null && sp > 0 && sp <= 8) {
      cre = x;
      cim = y;
      span = Math.max(DEEPEST, sp);
    }
    tick().then(() => (ready = true));
  });

  // The zoom lives in the URL, with as many digits as the depth needs.
  $effect(() => {
    if (!ready) return;
    const isHome =
      span === HOME.span && cre === fromNum(HOME.x) && cim === fromNum(HOME.y);
    const digits = Math.max(6, Math.ceil(-Math.log10(span)) + 4);
    setQuery({
      x: isHome ? null : toDec(cre, digits),
      y: isHome ? null : toDec(cim, digits),
      span: isHome ? null : span.toPrecision(4),
    });
  });
  $effect(() => {
    if (HOME.span / span >= 1e6) solve("/lab/mandelbrot");
  });

  // Shallow views: more detail the deeper you go. Deep views: set from a probe of the view.
  let deepMax = $state(2000);
  const max = $derived(
    deep ? deepMax : Math.round(120 + 60 * Math.log2(HOME.span / span)),
  );
  const pts = $derived(probe && !deep ? orbit(probe.x, probe.y, 80) : []);
  const escaped = $derived(
    pts.length > 0 && Math.hypot(...pts[pts.length - 1]) > 2,
  );

  /** Complex point → percent of the canvas, for the SVG overlay. */
  const px = (x: number) => ((x - view.x) / span + 0.5) * 100;
  const py = (y: number) => ((y - view.y) / (span * aspect) + 0.5) * 100;
  const fmt = (x: number, y: number) => {
    const im = -y;
    if (Math.abs(im) < 1e-9) return x.toFixed(3);
    return `${x.toFixed(3)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(3)}i`;
  };

  /** Pointer → offset from the centre, in the complex plane. */
  function offset(e: MouseEvent) {
    const r = canvas!.getBoundingClientRect();
    return {
      dx: ((e.clientX - r.left) / r.width - 0.5) * span,
      dy: ((e.clientY - r.top - r.height / 2) / r.width) * span,
    };
  }
  function toC(e: MouseEvent) {
    const { dx, dy } = offset(e);
    return { x: view.x + dx, y: view.y + dy };
  }

  // Rendering is split into horizontal bands across a pool of workers, one per core.
  const POOL = Math.max(
    1,
    Math.min(
      8,
      (typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 4,
    ),
  );
  let workers: Worker[] = [];
  let job = 0;
  let left = 0; // bands still out for the current job
  let rendering = $state(false);

  function spawn() {
    workers.forEach((w) => w.terminate());
    workers = Array.from({ length: POOL }, () => {
      const w = new Worker(new URL("./mandelbrot.worker.ts", import.meta.url), {
        type: "module",
      });
      w.onmessage = ({ data }: MessageEvent<Done>) => {
        if (data.id !== job || !canvas) return;
        if (data.kind === "probe") return onProbe(data.counts);
        const img = new ImageData(data.pixels, data.w, data.y1 - data.y0);
        if (scale === 1) canvas.getContext("2d")!.putImageData(img, 0, data.y0);
        else low!.getContext("2d")!.putImageData(img, 0, data.y0);
        if (--left > 0) return;
        if (scale === 1) return void (rendering = false);
        // The preview is in: stretch it over the canvas, then render at full size.
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(low!, 0, 0, canvas.width, canvas.height);
        dispatch(1);
      };
      return w;
    });
  }

  let size = { w: 0, h: 0 };
  // Deep renders go out twice: a quarter-size preview first, then full size.
  let scale = 1;
  let low: OffscreenCanvas | null = null;
  function dispatch(sc: number) {
    scale = sc;
    const w = Math.ceil(size.w / sc);
    const h = Math.ceil(size.h / sc);
    if (sc > 1) low = new OffscreenCanvas(w, h);
    const rows = Math.ceil(h / POOL);
    const bands = workers
      .map((wk, k) => ({
        wk,
        y0: Math.min(h, k * rows),
        y1: Math.min(h, (k + 1) * rows),
      }))
      .filter((b) => b.y1 > b.y0);
    left = bands.length;
    for (const { wk, y0, y1 } of bands) {
      const band = { id: job, span, max, w, h, y0, y1 };
      wk.postMessage(
        (deep
          ? { ...band, kind: "deep", cre, cim }
          : { ...band, kind: "direct", x: view.x, y: view.y }) satisfies Job,
      );
    }
  }

  // Deep views need very different iteration limits (thousands to tens of thousands), so
  // sample the view first and set the limit a little above most pixels' escape counts.
  function onProbe(counts: Float64Array) {
    const out = [...counts].filter((c) => c >= 0).sort((a, b) => a - b);
    if (out.length) {
      const p90 = out[Math.floor(out.length * 0.9)];
      deepMax = Math.round(Math.min(60000, Math.max(1000, p90 * 1.3 + 500)));
    }
    dispatch(4);
  }

  $effect(() => {
    if (!canvas) return;
    void [cre, cim, span, box];
    // Cap the pixel count so a 4K fullscreen render stays quick.
    const dpr = Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(
        (deep ? 1_200_000 : 3_000_000) /
          (canvas.clientWidth * canvas.clientHeight || 1),
      ),
    );
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    size = { w, h };
    // A render still running is for a stale view: kill it rather than wait for it.
    if (rendering || !workers.length) spawn();
    rendering = true;
    job++;
    if (deep)
      workers[0].postMessage({
        id: job,
        kind: "probe",
        cre,
        cim,
        span,
        max: 60000,
      } satisfies Job);
    else dispatch(1);
  });

  $effect(() => () => workers.forEach((w) => w.terminate()));

  // Re-render when the canvas changes size (entering or leaving fullscreen, resizing).
  let box = $state(0);
  $effect(() => {
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      aspect = canvas!.clientHeight / canvas!.clientWidth || 1;
      box++;
    });
    ro.observe(canvas);
    const onFull = () => (full = document.fullscreenElement === stage);
    document.addEventListener("fullscreenchange", onFull);
    // Scroll to zoom around the cursor. Needs a non-passive listener to stop the page scrolling.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { dx, dy } = offset(e);
      zoom(Math.exp(e.deltaY * 0.002), dx, dy);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      document.removeEventListener("fullscreenchange", onFull);
      canvas?.removeEventListener("wheel", onWheel);
    };
  });

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else stage?.requestFullscreen?.();
  }
  const bottom = $derived(span <= DEEPEST * 1.01);

  function onKey(e: KeyboardEvent) {
    const step = span / 8;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => shift(-step, 0),
      ArrowRight: () => shift(step, 0),
      ArrowUp: () => shift(0, -step),
      ArrowDown: () => shift(0, step),
      "+": () => zoom(0.5),
      "=": () => zoom(0.5),
      "-": () => zoom(2),
    };
    if (moves[e.key]) {
      e.preventDefault();
      moves[e.key]();
    }
  }

  function zoomAt(e: MouseEvent) {
    const { dx, dy } = offset(e);
    shift(dx, dy);
    zoom(e.shiftKey ? 2 : 0.5);
  }

  const s = stylex.create({
    stage: { position: "relative", backgroundColor: color["--color-bg"] },
    fullCanvas: {
      width: "100vw",
      height: "100vh",
      aspectRatio: "auto",
      borderRadius: 0,
      borderWidth: 0,
    },
    fullBar: {
      position: "absolute",
      left: 12,
      right: 12,
      bottom: 12,
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 6,
      paddingBlock: 6,
      paddingInline: 10,
      borderRadius: 6,
      backgroundColor: "rgba(22, 27, 34, 0.85)",
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
    },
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

<div bind:this={stage} {...stylex.attrs(s.stage)}>
  <canvas
    bind:this={canvas}
    tabindex="0"
    aria-label="Mandelbrot set. Move over it to trace a point's orbit. Click to zoom in, shift-click to zoom out, arrow keys to pan, plus and minus to zoom."
    onclick={zoomAt}
    onpointermove={(e) => !deep && (probe = toC(e))}
    onkeydown={onKey}
    {...stylex.attrs(s.canvas, full && s.fullCanvas)}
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
      rx={(2 / span) * 100}
      ry={(2 / (span * aspect)) * 100}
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
  {#if full}
    <div {...stylex.attrs(s.fullBar)}>
      <Btn onclick={() => zoom(0.5)}>zoom in</Btn>
      <Btn onclick={() => zoom(2)}>zoom out</Btn>
      <Btn onclick={home}>reset</Btn>
      <Btn onclick={toggleFull}>exit</Btn>
      <span {...stylex.attrs(s.readout)}
        >{HOME.span / span < 1e6
          ? `×${Math.round(HOME.span / span).toLocaleString("en")}`
          : `×10^${Math.log10(HOME.span / span).toFixed(1)}`} · {max} iterations{deep
          ? " · perturbation"
          : ""}{bottom ? " · max zoom" : ""}{rendering
          ? " · rendering…"
          : ""}</span
      >
    </div>
  {/if}
</div>

<div {...stylex.attrs(s.examples)}>
  {#each EXAMPLES as ex (ex.label)}
    <Btn
      pressed={probe?.x === ex.x && probe?.y === ex.y}
      onclick={() => (probe = ex)}>{ex.label}</Btn
    >
  {/each}
</div>

{#if probe && !deep}
  <div aria-live="polite" {...stylex.attrs(s.panel)}>
    c = {fmt(probe.x, probe.y)} ·
    {#if escaped}
      <span {...stylex.attrs(s.verdictOut)}
        >escapes in {pts.length - 1}
        {pts.length - 1 === 1 ? "step" : "steps"}, outside the set</span
      >
    {:else}
      <span {...stylex.attrs(s.verdictIn)}
        >inside |z| ≤ 2 after {pts.length - 1} steps, in the set</span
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
  <Btn onclick={() => zoom(0.5)}>zoom in</Btn>
  <Btn onclick={() => zoom(2)}>zoom out</Btn>
  <Btn onclick={home}>reset</Btn>
  <Btn onclick={toggleFull}>fullscreen</Btn>
  <span {...stylex.attrs(s.readout)}
    >{HOME.span / span < 1e6
      ? `×${Math.round(HOME.span / span).toLocaleString("en")}`
      : `×10^${Math.log10(HOME.span / span).toFixed(1)}`} · {max} iterations{deep
      ? " · perturbation"
      : ""}{bottom ? " · max zoom" : ""} · {rendering
      ? "rendering…"
      : "click or scroll to zoom"}</span
  >
</div>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import Btn from "./Btn.svelte";
  import { onMount, tick } from "svelte";
  import { solve } from "./challenge";
  import { expand, newton, newtonOrbit, type C } from "./newton";
  import { query, setQuery } from "./url";
  import { ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  const HOME = { x: 0, y: 0, span: 4 }; // [−2, 2] × [−2, 2]
  const COLOURS = [
    [68, 147, 248],
    [210, 153, 34],
    [163, 113, 247],
    [63, 185, 80],
    [255, 123, 114],
  ];
  const unity = (n: number): C[] =>
    Array.from({ length: n }, (_, k) => [
      Math.cos((2 * Math.PI * k) / n),
      Math.sin((2 * Math.PI * k) / n),
    ]);
  const PRESETS: { label: string; roots: C[]; note: string }[] = [
    {
      label: "z³ − 1",
      roots: unity(3),
      note: "Three roots divide the plane into three basins with a shared fractal border.",
    },
    {
      label: "z⁴ − 1",
      roots: unity(4),
      note: "Four roots sit on the axes, and points on either axis move straight to a root.",
    },
    {
      label: "z³ − 2z + 2",
      roots: [
        [-1.76929, 0],
        [0.88465, 0.58974],
        [0.88465, -0.58974],
      ],
      note: "Points in the dark regions enter a 2-cycle between 0 and 1 and never reach a root.",
    },
    {
      label: "5 roots",
      roots: [
        [-1.2, 0.6],
        [0.3, 1.1],
        [1.3, 0.2],
        [0.4, -1.1],
        [-0.9, -0.8],
      ],
      note: "Drag any white dot to move a root and see the basins shift.",
    },
  ];

  let roots: C[] = $state(PRESETS[0].roots.map((r) => [...r] as C));
  let preset = $state(0);
  let drag = $state(-1);
  let canvas: HTMLCanvasElement | undefined = $state();
  let svg: SVGSVGElement | undefined = $state();
  type Probe = { x: number; y: number; root: number; steps: number };
  let probe = $state<Probe | null>(null);
  let view = $state({ ...HOME });
  let moved = false;
  let ready = $state(false);

  // Roots and zoom live in the URL, so a link reopens the same picture.
  onMount(() => {
    const q = query();
    const rs = (q.get("roots") ?? "")
      .split(";")
      .map((p) => p.split(",").map(Number))
      .filter((p) => p.length === 2 && p.every(Number.isFinite)) as C[];
    if (rs.length >= 2 && rs.length <= 5) {
      roots = rs;
      preset = -1;
    }
    const [x, y, span] = ["x", "y", "span"].map((k) => Number(q.get(k) ?? NaN));
    if ([x, y, span].every(Number.isFinite) && span > 0) view = { x, y, span };
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (!ready) return;
    const home = view.span === HOME.span && view.x === 0 && view.y === 0;
    setQuery({
      roots:
        preset === 0
          ? null
          : roots.map((p) => p.map((v) => +v.toFixed(4)).join(",")).join(";"),
      x: home ? null : String(view.x),
      y: home ? null : String(view.y),
      span: home ? null : String(view.span),
    });
  });
  const orbit = $derived(
    probe
      ? newtonOrbit(probe.x, probe.y, $state.snapshot(roots) as C[], 30)
      : [],
  );
  $effect(() => {
    if (probe && probe.root < 0) solve("/lab/newton");
  });

  $effect(() => {
    if (!canvas) return;
    // Coarse while dragging so it keeps up, full resolution when let go.
    const full = Math.min(
      Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)),
      560,
    );
    const size = drag >= 0 ? Math.round(full / 3) : full;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    const rs = $state.snapshot(roots) as C[];
    const { x: vx, y: vy, span } = view;
    for (let py = 0; py < size; py++)
      for (let px = 0; px < size; px++) {
        const [k, n] = newton(
          vx + ((px + 0.5) / size - 0.5) * span,
          vy + (0.5 - (py + 0.5) / size) * span,
          rs,
          64,
        );
        const i = (py * size + px) * 4;
        // Brighter where it converged faster.
        const shade = k < 0 ? 0 : Math.max(0.18, 1 - n / 24);
        const [r, g, b] = k < 0 ? [0, 0, 0] : COLOURS[k % COLOURS.length];
        img.data[i] = 13 + (r - 13) * shade;
        img.data[i + 1] = 17 + (g - 17) * shade;
        img.data[i + 2] = 23 + (b - 23) * shade;
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
  });

  const toPlane = (e: MouseEvent): C => {
    const r = svg!.getBoundingClientRect();
    return [
      view.x + ((e.clientX - r.left) / r.width - 0.5) * view.span,
      view.y + (0.5 - (e.clientY - r.top) / r.height) * view.span,
    ];
  };
  const X = (x: number) => ((x - view.x) / view.span + 0.5) * 100;
  const Y = (y: number) => (0.5 - (y - view.y) / view.span) * 100;

  function onMove(e: PointerEvent) {
    const [x, y] = toPlane(e);
    if (drag >= 0) {
      moved = true;
      roots[drag] = [x, y];
    }
    const [root, steps] = newton(x, y, $state.snapshot(roots) as C[], 64);
    probe = { x, y, root, steps };
  }

  // Click to zoom in on a border, shift-click to zoom out.
  function onClick(e: MouseEvent) {
    if (moved) return void (moved = false);
    const [x, y] = toPlane(e);
    view = { x, y, span: view.span * (e.shiftKey ? 2 : 0.5) };
  }

  const num = (v: number) =>
    (Math.abs(v) < 5e-3 ? 0 : v).toFixed(2).replace("-", "−");
  const fmt = (re: number, im: number) =>
    Math.abs(im) < 5e-3
      ? num(re)
      : `${num(re)} ${im < 0 ? "−" : "+"} ${Math.abs(im).toFixed(2)}i`;
  // p(z) multiplied out from its roots; terms with tiny coefficients are dropped.
  const poly = $derived.by(() => {
    const co = expand($state.snapshot(roots) as C[]);
    const deg = co.length - 1;
    return co
      .map(([re, im], i) => {
        const p = deg - i;
        const z = p === 0 ? "" : p === 1 ? "z" : `z${"⁰¹²³⁴⁵"[p]}`;
        if (i === 0) return z;
        if (Math.hypot(re, im) < 5e-3) return "";
        if (Math.abs(im) >= 5e-3) return ` + (${fmt(re, im)})${z}`;
        const a = Math.abs(re)
          .toFixed(2)
          .replace(/\.?0+$/, "");
        return `${re < 0 ? " − " : " + "}${a === "1" && z ? "" : a}${z}`;
      })
      .join("");
  });

  const s = stylex.create({
    stage: { position: "relative" },
    canvas: { aspectRatio: "1", backgroundColor: color["--color-bg"] },
    overlay: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      touchAction: "none",
      cursor: "crosshair",
    },
    root: { cursor: "grab" },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <div {...stylex.attrs(s.stage)}>
    <canvas
      bind:this={canvas}
      aria-hidden="true"
      {...stylex.attrs(ui.canvas, s.canvas)}
    ></canvas>
    <svg
      bind:this={svg}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Basins of attraction of Newton's method. Drag the white dots to move the roots."
      onpointermove={onMove}
      onpointerup={() => (drag = -1)}
      onclick={onClick}
      onpointerleave={() => (probe = null)}
      {...stylex.attrs(s.overlay)}
    >
      {#if orbit.length > 1}
        <polyline
          points={orbit.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}
          fill="none"
          stroke="#e6edf3"
          stroke-width="0.5"
          stroke-opacity="0.9"
        />
        {#each orbit.slice(0, 12) as [x, y], i (i)}
          <circle
            cx={X(x)}
            cy={Y(y)}
            r={i ? 0.7 : 1.1}
            fill={i ? "#e6edf3" : "#3fb950"}
          />
        {/each}
      {/if}
      {#each roots as [x, y], i (i)}
        <circle
          cx={X(x)}
          cy={Y(y)}
          r="2.2"
          fill="#0d1117"
          stroke="#e6edf3"
          stroke-width="0.8"
          role="presentation"
          onpointerdown={(e) => {
            drag = i;
            moved = false;
            preset = -1;
            svg!.setPointerCapture(e.pointerId);
          }}
          {...stylex.attrs(s.root)}
        />
      {/each}
    </svg>
  </div>
  <div {...stylex.attrs(ui.strip)}>
    {#each PRESETS as p, i (p.label)}
      <Btn
        pressed={preset === i}
        onclick={() => {
          preset = i;
          roots = p.roots.map((r) => [...r] as C);
        }}>{p.label}</Btn
      >
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span>p(z) = <span {...stylex.attrs(ui.fg)}>{poly}</span></span>
    <span {...stylex.attrs(ui.right)}>
      {#if probe}
        z₀ = {fmt(probe.x, probe.y)} →
        {#if probe.root < 0}<span {...stylex.attrs(ui.red)}>no root</span
          >{:else}root {probe.root + 1} in {probe.steps}
          {probe.steps === 1 ? "step" : "steps"}{/if}
      {:else}
        hover to trace an orbit
      {/if}
    </span>
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <Btn onclick={() => (view = { ...view, span: view.span / 2 })}>zoom in</Btn>
    <Btn onclick={() => (view = { ...view, span: view.span * 2 })}>zoom out</Btn
    >
    <Btn onclick={() => (view = { ...HOME })}>reset view</Btn>
    <span {...stylex.attrs(ui.right)}
      >×{(HOME.span / view.span).toLocaleString("en")} · click to zoom in, shift-click
      out</span
    >
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>
  {preset >= 0
    ? PRESETS[preset].note
    : "Each root keeps its own basin, and all basins share the same fractal border."}
</p>

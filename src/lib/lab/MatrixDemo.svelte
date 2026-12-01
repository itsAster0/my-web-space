<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { solve } from "./challenge";
  import { query, setQuery } from "./url";
  import { apply, det, eig, singular, trace, type M2 } from "./matrix";
  import { ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  const r30 = Math.PI / 6;
  const PRESETS: { label: string; m: M2; note: string }[] = [
    {
      label: "identity",
      m: [1, 0, 0, 1],
      note: "Every point stays fixed, so every nonzero vector is an eigenvector with λ = 1.",
    },
    {
      label: "rotate 30°",
      m: [Math.cos(r30), -Math.sin(r30), Math.sin(r30), Math.cos(r30)],
      note: "Every direction rotates, so there are no real eigenvectors, and det = 1 preserves area.",
    },
    {
      label: "shear",
      m: [1, 1, 0, 1],
      note: "Only the x-axis stays on its line as an eigenvector, and area stays unchanged.",
    },
    {
      label: "stretch",
      m: [2, 0, 0, 0.5],
      note: "The axes are eigenvectors scaled by 2 and ½, so total area stays unchanged.",
    },
    {
      label: "symmetric",
      m: [2, 1, 1, 2],
      note: "A symmetric matrix has perpendicular eigenvectors, here with λ = 3 and λ = 1.",
    },
    {
      label: "reflect",
      m: [1, 0, 0, -1],
      note: "With det = −1, the map flips the unit square and reverses orientation.",
    },
    {
      label: "project",
      m: [1, 1, 0.5, 0.5],
      note: "With det = 0, the map flattens the entire plane onto a single line.",
    },
  ];
  let m: M2 = $state([...PRESETS[2].m]);
  let preset = $state(2);
  let drag: 0 | 1 | -1 = $state(-1);
  let svg: SVGSVGElement | undefined = $state();

  // Scrub t from 0 to 1 to watch the identity turn into A.
  let t = $state(1);
  const v = $derived(
    m.map((x, i) => (i === 0 || i === 3 ? 1 : 0) * (1 - t) + x * t) as M2,
  );
  const D = $derived(det(v));
  const E = $derived(eig(v));
  const S = $derived(singular(v));
  // The ellipse's semi-axes: A applied to the eigenvectors of AᵀA.
  const axes = $derived.by(() => {
    const [a, b, c, d] = v;
    const ata = eig([
      a * a + c * c,
      a * b + c * d,
      a * b + c * d,
      b * b + d * d,
    ]);
    return ata.real ? ata.vectors.map(([x, y]) => apply(v, x, y)) : [];
  });
  const pt = (x: number, y: number) => apply(v, x, y).join(",");
  const lines = $derived(
    E.real &&
      Math.abs(E.values[0] - E.values[1]) < 1e-9 &&
      !(v[1] === 0 && v[2] === 0)
      ? E.vectors.slice(0, 1)
      : E.real
        ? E.vectors
        : [],
  );

  let ready = $state(false);
  onMount(() => {
    const q = query().get("m")?.split(",").map(Number);
    if (q?.length === 4 && q.every(Number.isFinite)) {
      m = q as M2;
      preset = -1;
    }
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready)
      setQuery({
        m: preset === 2 ? null : m.map((x) => +x.toFixed(3)).join(","),
      });
  });
  // A reflection: det = −1 with perpendicular eigenvectors, found by dragging.
  $effect(() => {
    const e = eig(m);
    if (
      preset === -1 &&
      Math.abs(det(m) + 1) < 0.02 &&
      e.real &&
      Math.abs(
        e.vectors[0][0] * e.vectors[1][0] + e.vectors[0][1] * e.vectors[1][1],
      ) < 0.02
    )
      solve("/lab/matrix");
  });

  function nudge(i: 0 | 1, e: KeyboardEvent) {
    const d = {
      ArrowLeft: [-0.1, 0],
      ArrowRight: [0.1, 0],
      ArrowUp: [0, 0.1],
      ArrowDown: [0, -0.1],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    const c = (x: number) =>
      Math.max(-3.9, Math.min(3.9, Math.round(x * 10) / 10));
    m =
      i === 0
        ? [c(m[0] + d[0]), m[1], c(m[2] + d[1]), m[3]]
        : [m[0], c(m[1] + d[0]), m[2], c(m[3] + d[1])];
    preset = -1;
    t = 1;
  }
  const R = 7;
  const grid = $derived(
    Array.from({ length: 2 * R + 1 }, (_, i) => i - R).flatMap((k) => [
      [apply(v, k, -R), apply(v, k, R)],
      [apply(v, -R, k), apply(v, R, k)],
    ]),
  );
  const circle = $derived(
    Array.from({ length: 72 }, (_, i) =>
      pt(Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)),
    ).join(" "),
  );

  function onMove(e: PointerEvent) {
    if (drag < 0 || !svg) return;
    const r = svg.getBoundingClientRect();
    const snap = (v: number) =>
      Math.max(-3.9, Math.min(3.9, Math.round(v * 10) / 10));
    const x = snap(((e.clientX - r.left) / r.width) * 8 - 4);
    const y = snap(4 - ((e.clientY - r.top) / r.height) * 8);
    if (drag === 0) m = [x, m[1], y, m[3]];
    else m = [m[0], x, m[2], y];
    preset = -1;
    t = 1;
  }

  const f = (v: number) =>
    Math.abs(v) < 5e-3 ? "0" : (+v.toFixed(2)).toString().replace("-", "−");

  const s = stylex.create({
    svg: {
      display: "block",
      width: "100%",
      aspectRatio: "1",
      backgroundColor: color["--color-bg"],
      touchAction: "none",
    },
    handle: {
      cursor: "grab",
      outlineStyle: "none",
      stroke: { ":focus-visible": "#e6edf3" },
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <svg
    bind:this={svg}
    viewBox="-4 -4 8 8"
    role="img"
    aria-label="The plane after the matrix acts on it. Drag the orange and blue arrow heads to change the matrix columns."
    onpointermove={onMove}
    onpointerup={() => (drag = -1)}
    {...stylex.attrs(s.svg)}
  >
    <g transform="scale(1,-1)">
      {#each Array.from({ length: 9 }, (_, i) => i - 4) as k (k)}
        <line
          x1={k}
          y1="-4"
          x2={k}
          y2="4"
          stroke="#161b22"
          vector-effect="non-scaling-stroke"
        />
        <line
          x1="-4"
          y1={k}
          x2="4"
          y2={k}
          stroke="#161b22"
          vector-effect="non-scaling-stroke"
        />
      {/each}
      {#each grid as [[x1, y1], [x2, y2]], i (i)}
        <line
          {x1}
          {y1}
          {x2}
          {y2}
          stroke={i === 2 * R || i === 2 * R + 1 ? "#6e7681" : "#30363d"}
          vector-effect="non-scaling-stroke"
        />
      {/each}
      <polygon
        points="0,0 {pt(1, 0)} {pt(1, 1)} {pt(0, 1)}"
        fill={D < 0 ? "rgba(255,123,114,0.25)" : "rgba(68,147,248,0.2)"}
        stroke={D < 0 ? "#ff7b72" : "#4493f8"}
        vector-effect="non-scaling-stroke"
      />
      <polygon
        points={circle}
        fill="none"
        stroke="#3fb950"
        stroke-opacity="0.7"
        stroke-dasharray="3 3"
        vector-effect="non-scaling-stroke"
      />
      {#each axes as [ax, ay], i (i)}
        <line
          x1="0"
          y1="0"
          x2={ax}
          y2={ay}
          stroke="#3fb950"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
        />
      {/each}
      {#if lines.length}
        {#each lines as [vx, vy], i (i)}
          <line
            x1={-9 * vx}
            y1={-9 * vy}
            x2={9 * vx}
            y2={9 * vy}
            stroke="#a371f7"
            stroke-dasharray="5 4"
            vector-effect="non-scaling-stroke"
          />
        {/each}
      {/if}
      {#each [[v[0], v[2], "#d29922"], [v[1], v[3], "#4493f8"]] as const as [x, y, c], i (i)}
        <line
          x1="0"
          y1="0"
          x2={x}
          y2={y}
          stroke={c}
          stroke-width="2.5"
          vector-effect="non-scaling-stroke"
        />
        <circle
          cx={x}
          cy={y}
          r="0.22"
          fill={c}
          stroke="#0d1117"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
          role="button"
          tabindex="0"
          aria-label="{i === 0 ? 'first' : 'second'} column, ({f(x)}, {f(
            y,
          )}). Arrow keys move it."
          onkeydown={(e) => nudge(i as 0 | 1, e)}
          onpointerdown={(e) => {
            drag = i as 0 | 1;
            svg!.setPointerCapture(e.pointerId);
          }}
          {...stylex.attrs(s.handle)}
        />
      {/each}
    </g>
  </svg>
  <div {...stylex.attrs(ui.strip)}>
    {#each PRESETS as p, i (p.label)}
      <Btn
        pressed={preset === i}
        onclick={() => {
          preset = i;
          m = [...p.m];
        }}>{p.label}</Btn
      >
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span {...stylex.attrs(ui.slider)}>
      I → A
      <Slider
        bind:value={t}
        min={0}
        max={1}
        step={0.01}
        label="blend from identity to A"
      />
      <span {...stylex.attrs(ui.fg)}>t = {t.toFixed(2)}</span>
    </span>
    <span {...stylex.attrs(ui.right)}
      ><span {...stylex.attrs(ui.green)}>—</span> σ axes ·
      <span {...stylex.attrs(ui.purple)}>- -</span> eigenvectors</span
    >
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span>
      A = [<span {...stylex.attrs(ui.orange)}>{f(m[0])}</span>
      <span {...stylex.attrs(ui.blue)}>{f(m[1])}</span>;
      <span {...stylex.attrs(ui.orange)}>{f(m[2])}</span>
      <span {...stylex.attrs(ui.blue)}>{f(m[3])}</span>]
    </span>
    <span {...stylex.attrs(ui.right)}
      >det <span {...stylex.attrs(ui.fg)}>{f(D)}</span> · tr {f(trace(m))}</span
    >
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span {...stylex.attrs(ui.purple)}>
      λ = {E.real
        ? `${f(E.values[0])}, ${f(E.values[1])}`
        : `${f(E.re)} ± ${f(E.im)}i`}
    </span>
    <span {...stylex.attrs(ui.right, ui.green)}>σ = {f(S[0])}, {f(S[1])}</span>
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>
  {preset >= 0
    ? PRESETS[preset].note
    : `Area scales by |det| = ${f(Math.abs(D))}${D < 0 ? " and orientation reverses" : ""}.`}
</p>

<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { onScreen } from "./onscreen";
  import { step } from "$lib/life";
  import { color, font } from "$lib/tokens.stylex";
  import { toBits } from "./float";
  import { dft, resample, SHAPES, tip } from "./fourier";
  import { lorenzStep, type Vec3 } from "./lorenz";
  import { colour, escape } from "./mandelbrot";
  import { H as GH, MAPS, W as GW, search } from "./paths";
  import { THUMBS } from "./thumbs";
  import type { labPages } from "$lib/lab";

  // Small live thumbnails for the /lab index.
  let {
    kind,
  }: {
    kind: (typeof labPages)[number]["glyph"];
  } = $props();

  const FLOATS = [
    { label: "0.1", v: 0.1 },
    { label: "0.1 + 0.2", v: 0.1 + 0.2 },
    { label: "0.3", v: 0.3 },
    { label: "2^53", v: 2 ** 53 },
    { label: "Infinity", v: Infinity },
    { label: "NaN", v: NaN },
  ];
  let fi = $state(1);

  let canvas: HTMLCanvasElement | undefined = $state();
  let box: HTMLElement;

  onMount(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vis = onScreen(box);
    // Like setInterval, but idle while the card is off screen or the tab is hidden.
    const every = (fn: () => void, ms: number) => {
      const id = setInterval(() => vis.on && !document.hidden && fn(), ms);
      return () => {
        clearInterval(id);
        vis.stop();
      };
    };
    if (kind === "float") {
      if (still) return;
      return every(() => (fi = (fi + 1) % FLOATS.length), 2200);
    }
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const w = (canvas.width =
      canvas.clientWidth * Math.min(devicePixelRatio, 2));
    const h = (canvas.height =
      canvas.clientHeight * Math.min(devicePixelRatio, 2));
    if (kind in THUMBS) {
      const draw = THUMBS[kind];
      draw(ctx, w, h);
      if (still) return () => vis.stop();
      // Play while the card is hovered or focused, then settle back on the still frame.
      const card = box.closest("a") ?? box;
      let raf = 0;
      const start = () => {
        let t = 0;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function frame() {
          draw(ctx, w, h, t++);
          raf = requestAnimationFrame(frame);
        });
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        draw(ctx, w, h);
      };
      card.addEventListener("pointerenter", start);
      card.addEventListener("pointerleave", stop);
      card.addEventListener("focus", start);
      card.addEventListener("blur", stop);
      return () => {
        stop();
        card.removeEventListener("pointerenter", start);
        card.removeEventListener("pointerleave", stop);
        card.removeEventListener("focus", start);
        card.removeEventListener("blur", stop);
        vis.stop();
      };
    }
    if (kind === "mandelbrot") {
      // The whole set, so it reads as the Mandelbrot set at thumbnail size.
      const img = ctx.createImageData(w, h);
      const span = 3.4;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const cx = -0.65 + (x / w - 0.5) * span;
          const cy = ((y - h / 2) / w) * span;
          const [r, g, b] = colour(escape(cx, cy, 120));
          const i = (y * w + x) * 4;
          img.data.set([r, g, b, 255], i);
        }
      ctx.putImageData(img, 0, 0);
      return;
    }
    if (kind === "fourier") {
      // A heart redrawn by its 24 biggest circles, looping.
      const terms = dft(resample(SHAPES.heart(), 128));
      const M = 24;
      const k = (h / 2) * 0.85;
      const X = (x: number) => w / 2 + x * k;
      const Y = (y: number) => h / 2 + y * k;
      const px = Math.min(devicePixelRatio, 2);
      let t = still ? 0.999 : 0;
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1.5 * px;
        ctx.strokeStyle = "#d29922";
        ctx.beginPath();
        for (let i = 0; i <= 200 * t; i++) {
          const [x, y] = tip(terms, M, i / 200);
          if (i) ctx.lineTo(X(x), Y(y));
          else ctx.moveTo(X(x), Y(y));
        }
        ctx.stroke();
        let p = [0, 0];
        ctx.lineWidth = px;
        for (let i = 0; i < 10; i++) {
          const { freq, amp, phase } = terms[i];
          const a = 2 * Math.PI * freq * t + phase;
          const q = [p[0] + amp * Math.cos(a), p[1] + amp * Math.sin(a)];
          ctx.strokeStyle = "rgba(145, 152, 161, 0.25)";
          ctx.beginPath();
          ctx.arc(X(p[0]), Y(p[1]), amp * k, 0, 2 * Math.PI);
          ctx.stroke();
          ctx.strokeStyle = "rgba(230, 237, 243, 0.5)";
          ctx.beginPath();
          ctx.moveTo(X(p[0]), Y(p[1]));
          ctx.lineTo(X(q[0]), Y(q[1]));
          ctx.stroke();
          p = q;
        }
        t = (t + 0.004) % 1;
      };
      draw();
      if (still) return;
      return every(draw, 33);
    }
    if (kind === "lorenz") {
      // Twin trails a thousandth apart; respawn once they have split.
      const scale = Math.min(w / 50, h / 54);
      const X = (p: Vec3) => w / 2 + p[0] * scale;
      const Y = (p: Vec3) => h - 4 - p[2] * scale;
      let a: Vec3 = [-6, -8, 24];
      let b: Vec3 = [-6.001, -8, 24];
      let ticks = 0;
      const draw = () => {
        if (++ticks > 540) {
          ticks = 0;
          a = [-6, -8, 24];
          b = [-6.001, -8, 24];
          ctx.clearRect(0, 0, w, h);
        }
        ctx.fillStyle = "rgba(13, 17, 23, 0.02)";
        ctx.fillRect(0, 0, w, h);
        ctx.lineWidth = 1.5 * Math.min(devicePixelRatio, 2);
        for (const [p, c] of [
          [a, "#4493f8"],
          [b, "#d29922"],
        ] as const) {
          ctx.strokeStyle = c;
          ctx.beginPath();
          let q = p;
          ctx.moveTo(X(q), Y(q));
          for (let k = 0; k < 4; k++)
            ctx.lineTo(X((q = lorenzStep(q, 0.006))), Y(q));
          ctx.stroke();
          if (p === a) a = q;
          else b = q;
        }
      };
      if (still) {
        for (let k = 0; k < 900; k++) draw();
        return;
      }
      return every(draw, 33);
    }
    if (kind === "paths") {
      // A* replaying on the u-trap map.
      const board = MAPS["u-trap"].make();
      const r = search(board, "a*", false);
      const c = Math.min(w / GW, h / GH);
      const ox = (w - c * GW) / 2;
      const oy = (h - c * GH) / 2;
      let n = still ? r.steps : 0;
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < GW * GH; i++) {
          const x = ox + (i % GW) * c;
          const y = oy + Math.floor(i / GW) * c;
          const closed = r.closedAt[i] >= 0 && r.closedAt[i] < n;
          const open =
            !closed && r.openedAt[i] >= 0 && r.openedAt[i] <= n && n < r.steps;
          ctx.fillStyle = board.cells[i]
            ? "#30363d"
            : closed
              ? "rgba(68,147,248,0.35)"
              : open
                ? "#79c0ff"
                : "";
          if (board.cells[i] || closed || open)
            ctx.fillRect(x, y, c - 0.5, c - 0.5);
        }
        if (n >= r.steps) {
          ctx.strokeStyle = "#d29922";
          ctx.lineWidth = c * 0.4;
          ctx.beginPath();
          r.path.forEach((i, k) => {
            const x = ox + (i % GW) * c + c / 2;
            const y = oy + Math.floor(i / GW) * c + c / 2;
            if (k) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          });
          ctx.stroke();
        }
        for (const [i, col] of [
          [board.start, "#3fb950"],
          [board.goal, "#d29922"],
        ] as const) {
          ctx.fillStyle = col;
          ctx.fillRect(ox + (i % GW) * c, oy + Math.floor(i / GW) * c, c, c);
        }
        n += 4;
        if (n > r.steps + 4 * 50) n = 0; // hold the path ~2s, then replay
      };
      draw();
      if (still) return;
      return every(draw, 40);
    }
    // Life: a random soup on a small torus.
    const cell = 6 * Math.min(devicePixelRatio, 2);
    const gw = Math.ceil(w / cell);
    const gh = Math.ceil(h / cell);
    let grid: Uint8Array = Uint8Array.from({ length: gw * gh }, () =>
      Math.random() < 0.3 ? 1 : 0,
    );
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#3fb950";
      for (let i = 0; i < grid.length; i++)
        if (grid[i])
          ctx.fillRect(
            (i % gw) * cell,
            Math.floor(i / gw) * cell,
            cell - 1,
            cell - 1,
          );
      grid = step(grid, gw, gh);
    };
    draw();
    if (still) return;
    return every(draw, 160);
  });

  const fbits = $derived(toBits(FLOATS[fi].v).join(""));

  const s = stylex.create({
    box: {
      position: "relative",
      display: "grid",
      placeItems: "center",
      aspectRatio: "16 / 9",
      overflow: "hidden",
      backgroundColor: color["--color-bg"],
      borderBottomWidth: 1,
      borderBottomStyle: "solid",
      borderBottomColor: color["--color-border"],
    },
    canvas: { position: "absolute", inset: 0, width: "100%", height: "100%" },
    fbits: {
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      letterSpacing: "0.05em",
      textAlign: "center",
      lineHeight: 1.6,
    },
    sign: { color: color["--color-orange"] },
    exp: { color: color["--color-purple"] },
    frac: { color: color["--color-link"] },
    fval: {
      fontSize: "0.75rem",
      color: color["--color-subtle"],
      letterSpacing: 0,
    },
  });
</script>

<div bind:this={box} aria-hidden="true" {...stylex.attrs(s.box)}>
  {#if kind !== "float"}
    <canvas bind:this={canvas} {...stylex.attrs(s.canvas)}></canvas>
  {:else}
    <div {...stylex.attrs(s.fbits)}>
      <span {...stylex.attrs(s.sign)}>{fbits[0]}</span>
      <span {...stylex.attrs(s.exp)}>{fbits.slice(1, 12)}</span>
      <span {...stylex.attrs(s.frac)}>{fbits.slice(12, 28)}…</span>
      <div {...stylex.attrs(s.fval)}>{FLOATS[fi].label} → {FLOATS[fi].v}</div>
    </div>
  {/if}
</div>

// Thumbnails for the newer /lab notes. Called with no `t` for the still frame,
// and with t = 0, 1, 2, … each frame while the card is hovered.
import { spacetime } from "./ca";
import { huffman, type HNode } from "./huffman";
import { spins, sweep, TC } from "./ising";
import { apply, type M2 } from "./matrix";
import { carve, generate, type Edge } from "./maze";
import { dart } from "./montecarlo";
import { newton, type C } from "./newton";
import { H as GH, search, W as GW } from "./paths";
import { bobs, step, type S } from "./pendulum";
import { sieve, spiral } from "./primes";
import { layout, parse, subset, thompson } from "./regex";
import { mulberry32 } from "./rng";
import { zeta, type Cx } from "./zeta";

type Draw = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t?: number,
) => void;
const px = () => Math.min(devicePixelRatio, 2);

let mazeEdges: Edge[] | null = null;
let trail: [number, number][] | null = null;
let isingGrid: Int8Array | null = null;
let zetaPath: Cx[] | null = null;
const ISING_N = 96;

export const THUMBS: Record<string, Draw> = {
  automata(ctx, w, h, t) {
    const cell = 3 * px();
    const cols = Math.ceil(w / cell);
    const row = new Uint8Array(cols);
    row[cols >> 1] = 1;
    const rows = spacetime(row, 30, Math.ceil(h / cell));
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#e6edf3";
    rows
      .slice(0, t === undefined ? rows.length : t % (rows.length + 30))
      .forEach((r, y) =>
        r.forEach((v, i) => v && ctx.fillRect(i * cell, y * cell, cell, cell)),
      );
  },
  maze(ctx, w, h, t) {
    mazeEdges ??= generate("wilson", mulberry32(3));
    const E = mazeEdges.length;
    const k = t === undefined ? E : Math.min(E, (t * 3) % (E + 120));
    const board = carve(mazeEdges, k);
    const c = Math.min(w / GW, h / GH);
    const ox = (w - c * GW) / 2;
    const oy = (h - c * GH) / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#30363d";
    board.cells.forEach(
      (v, i) =>
        v && ctx.fillRect(ox + (i % GW) * c, oy + Math.floor(i / GW) * c, c, c),
    );
    if (k < E) return;
    const r = search(board, "a*", false);
    ctx.strokeStyle = "#d29922";
    ctx.lineWidth = c * 0.4;
    ctx.beginPath();
    r.path.forEach((i, n) => {
      const x = ox + (i % GW) * c + c / 2;
      const y = oy + Math.floor(i / GW) * c + c / 2;
      if (n) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.stroke();
  },
  newton(ctx, w, h, t) {
    // The three roots turn slowly while hovered; render at a third of the size to keep up.
    const a = (t ?? 0) * 0.015;
    const roots: C[] = [0, 1, 2].map((k) => [
      Math.cos(a + (2 * Math.PI * k) / 3),
      Math.sin(a + (2 * Math.PI * k) / 3),
    ]);
    const cols = [
      [68, 147, 248],
      [210, 153, 34],
      [163, 113, 247],
    ];
    const f = t === undefined ? 1 : 3;
    const sw = Math.ceil(w / f);
    const sh = Math.ceil(h / f);
    const img = new ImageData(sw, sh);
    const span = 3.2 / sh;
    for (let y = 0; y < sh; y++)
      for (let x = 0; x < sw; x++) {
        const [k, n] = newton(
          (x - sw / 2) * span,
          (sh / 2 - y) * span,
          roots,
          30,
        );
        const b = k < 0 ? 0 : Math.max(0.2, 1 - n / 20);
        const c = k < 0 ? [13, 17, 23] : cols[k];
        img.data.set(
          [
            13 + (c[0] - 13) * b,
            17 + (c[1] - 17) * b,
            23 + (c[2] - 23) * b,
            255,
          ],
          (y * sw + x) * 4,
        );
      }
    if (f === 1) return ctx.putImageData(img, 0, 0);
    const off = new OffscreenCanvas(sw, sh);
    off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, w, h);
  },
  pendulum(ctx, w, h, t) {
    if (!trail) {
      trail = [];
      let s: S = [2, 2.5, 0, 0];
      for (let i = 0; i < 3000; i++) {
        s = step(s, 0.01, "symplectic");
        const [, , x, y] = bobs(s);
        trail.push([x, y]);
      }
    }
    const k = h / 4.4;
    const n = t === undefined ? trail.length : (t * 12) % trail.length;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(163,113,247,0.5)";
    ctx.lineWidth = px();
    ctx.beginPath();
    trail
      .slice(0, Math.max(1, n))
      .forEach(([x, y], i) =>
        i
          ? ctx.lineTo(w / 2 + x * k, h / 2 + y * k)
          : ctx.moveTo(w / 2 + x * k, h / 2 + y * k),
      );
    ctx.stroke();
  },
  huffman(ctx, w, h) {
    const tree = huffman("she sells sea shells");
    let leaves = 0;
    let depth = 0;
    const pts: [number, number, number, number][] = [];
    const place = (n: HNode, d: number): [number, number] => {
      depth = Math.max(depth, d);
      if (n.sym !== undefined) return [leaves++, d];
      const a = place(n.l!, d + 1);
      const b = place(n.r!, d + 1);
      const p: [number, number] = [(a[0] + b[0]) / 2, d];
      pts.push([...p, ...a], [...p, ...b]);
      return p;
    };
    place(tree.root!, 0);
    const X = (x: number) => w * 0.12 + (x / (leaves - 1)) * w * 0.76;
    const Y = (y: number) => h * 0.15 + (y / depth) * h * 0.7;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#6e7681";
    ctx.lineWidth = px();
    for (const [x1, y1, x2, y2] of pts) {
      ctx.beginPath();
      ctx.moveTo(X(x1), Y(y1));
      ctx.lineTo(X(x2), Y(y2));
      ctx.stroke();
    }
    ctx.fillStyle = "#d29922";
    for (const [, , x, y] of pts) {
      ctx.beginPath();
      ctx.arc(X(x), Y(y), 2.5 * px(), 0, 2 * Math.PI);
      ctx.fill();
    }
  },
  regex(ctx, w, h, t) {
    const dfa = subset(thompson(parse("(a|b)*abb")));
    const edges = dfa.trans.flatMap((tr, from) =>
      Object.values(tr).map((to) => ({ from, to })),
    );
    const L = layout(dfa.sets.length, 0, edges);
    const X = (s: number) => w * 0.14 + (L.depth[s] / (L.cols - 1)) * w * 0.72;
    const Y = (s: number) => h / 2 + L.row[s] * h * 0.25;
    // While hovered, read "babb" one letter at a time and light the current state.
    let cur = -1;
    if (t !== undefined) {
      const input = "babb";
      const k = Math.floor(t / 25) % (input.length + 2);
      cur = 0;
      for (const c of input.slice(0, k)) cur = dfa.trans[cur][c] ?? 0;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#30363d";
    ctx.lineWidth = 1.5 * px();
    for (const e of edges) {
      if (e.from === e.to) continue;
      ctx.beginPath();
      ctx.moveTo(X(e.from), Y(e.from));
      ctx.quadraticCurveTo(
        (X(e.from) + X(e.to)) / 2,
        (Y(e.from) + Y(e.to)) / 2 + (e.to < e.from ? h * 0.3 : 0),
        X(e.to),
        Y(e.to),
      );
      ctx.stroke();
    }
    dfa.sets.forEach((_, s) => {
      ctx.fillStyle =
        s === cur ? "#e6edf3" : dfa.accept[s] ? "#4493f8" : "#161b22";
      ctx.strokeStyle = "#6e7681";
      ctx.beginPath();
      ctx.arc(X(s), Y(s), 9 * px(), 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    });
  },
  ising(ctx, w, h, t) {
    const n = ISING_N;
    if (!isingGrid) {
      const rand = mulberry32(5);
      isingGrid = spins(n, true, rand);
      for (let i = 0; i < 80; i++) sweep(isingGrid, n, TC, rand);
    }
    if (t !== undefined) sweep(isingGrid, n, TC, Math.random);
    const cell = Math.max(w / n, h / n);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#e6edf3";
    isingGrid.forEach(
      (v, i) =>
        v > 0 &&
        ctx.fillRect(
          (i % n) * cell,
          Math.floor(i / n) * cell,
          cell + 0.5,
          cell + 0.5,
        ),
    );
  },
  montecarlo(ctx, w, h, t) {
    const rand = mulberry32(9);
    const side = h * 0.9;
    const ox = (w - side) / 2;
    const oy = (h - side) / 2;
    const n = t === undefined ? 2500 : (t * 20) % 3000;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const d = dart(rand);
      ctx.fillStyle = d.hit ? "rgba(68,147,248,0.8)" : "rgba(210,153,34,0.8)";
      ctx.fillRect(
        ox + d.x * side,
        oy + (1 - d.y) * side,
        1.5 * px(),
        1.5 * px(),
      );
    }
  },
  matrix(ctx, w, h, t) {
    // Hovered: ease from the identity to the matrix and back.
    const e = t === undefined ? 1 : (1 - Math.cos(t * 0.04)) / 2;
    const target: M2 = [1.1, 0.6, 0.3, 0.9];
    const m = target.map(
      (v, i) => (i === 0 || i === 3 ? 1 : 0) * (1 - e) + v * e,
    ) as M2;
    const k = h / 5;
    const P = (x: number, y: number) => {
      const [a, b] = apply(m, x, y);
      return [w / 2 + a * k, h / 2 - b * k] as const;
    };
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = px();
    ctx.strokeStyle = "#30363d";
    for (let i = -8; i <= 8; i++)
      for (const [a, b] of [
        [P(i, -8), P(i, 8)],
        [P(-8, i), P(8, i)],
      ]) {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
      }
    ctx.fillStyle = "rgba(68,147,248,0.25)";
    ctx.beginPath();
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ])
      ctx.lineTo(...P(x, y));
    ctx.fill();
    ctx.lineWidth = 2.5 * px();
    for (const [x, y, c] of [
      [1, 0, "#d29922"],
      [0, 1, "#4493f8"],
    ] as const) {
      ctx.strokeStyle = c;
      ctx.beginPath();
      ctx.moveTo(...P(0, 0));
      ctx.lineTo(...P(x, y));
      ctx.stroke();
    }
  },
  primes(ctx, w, h, t) {
    const n = 151;
    const cells = spiral(n);
    const isP = sieve(n * n);
    const cell = Math.max(w / n, h / n);
    const oy = (h - n * cell) / 2;
    // Hovered: the spiral winds outward from 1.
    const upto = t === undefined ? n * n : (t * 150) % (n * n + 3000);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#e6edf3";
    cells.forEach(
      (k, i) =>
        isP[k] &&
        k <= upto &&
        ctx.fillRect((i % n) * cell, oy + Math.floor(i / n) * cell, cell, cell),
    );
  },
  zeta(ctx, w, h, t) {
    // ζ(½ + it) for t up to 40, passing through 0 at every zero.
    zetaPath ??= Array.from({ length: 1000 }, (_, i) => zeta(0.5, i * 0.04));
    const n =
      t === undefined ? zetaPath.length : (t * 4) % (zetaPath.length + 120);
    const k = h / 4.2;
    const X = (re: number) => w * 0.36 + re * k;
    const Y = (im: number) => h / 2 - im * k;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#e6edf3";
    ctx.lineWidth = px();
    ctx.beginPath();
    zetaPath
      .slice(0, n)
      .forEach(([a, b], i) =>
        i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)),
      );
    ctx.stroke();
    ctx.fillStyle = "#d29922";
    ctx.fillRect(X(0) - 2, Y(0) - 2, 4, 4);
  },
};

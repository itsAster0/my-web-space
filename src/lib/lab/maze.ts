import { EMPTY, H, W, WALL, type Board } from "./paths.ts";

// Rooms sit on odd coordinates of the pathfinding grid; walls fill the even ones.
export const COLS = (W - 2) >> 1;
export const ROWS = (H - 1) >> 1;
export const V = COLS * ROWS;

export type Gen = "dfs" | "kruskal" | "prim" | "wilson";
export type Edge = [number, number];

function nbrs(n: number): number[] {
  const c = n % COLS;
  const r = Math.floor(n / COLS);
  const out: number[] = [];
  if (c > 0) out.push(n - 1);
  if (c < COLS - 1) out.push(n + 1);
  if (r > 0) out.push(n - COLS);
  if (r < ROWS - 1) out.push(n + COLS);
  return out;
}

/** The V − 1 passages of a spanning tree over the rooms, in the order they were carved. */
export function generate(gen: Gen, rand: () => number): Edge[] {
  const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
  const edges: Edge[] = [];
  const inTree = new Uint8Array(V);
  if (gen === "dfs") {
    // Walk until stuck, then back up: long winding corridors.
    const stack = [0];
    inTree[0] = 1;
    while (stack.length) {
      const top = stack[stack.length - 1];
      const open = nbrs(top).filter((n) => !inTree[n]);
      if (!open.length) {
        stack.pop();
        continue;
      }
      const n = pick(open);
      inTree[n] = 1;
      edges.push([top, n]);
      stack.push(n);
    }
  } else if (gen === "kruskal") {
    // Every wall in random order; knock it down if it joins two separate pieces.
    const all: Edge[] = [];
    for (let n = 0; n < V; n++)
      for (const m of nbrs(n)) if (m > n) all.push([n, m]);
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    const parent = Int32Array.from({ length: V }, (_, i) => i);
    const find = (x: number): number =>
      parent[x] === x ? x : (parent[x] = find(parent[x]));
    for (const [a, b] of all) {
      const [ra, rb] = [find(a), find(b)];
      if (ra !== rb) {
        parent[ra] = rb;
        edges.push([a, b]);
      }
    }
  } else if (gen === "prim") {
    // Grow one region outward from a random wall on its border: many short dead ends.
    const frontier: Edge[] = nbrs(0).map((n) => [0, n]);
    inTree[0] = 1;
    while (frontier.length) {
      const i = Math.floor(rand() * frontier.length);
      const [a, b] = frontier[i];
      frontier[i] = frontier[frontier.length - 1];
      frontier.pop();
      if (inTree[b]) continue;
      inTree[b] = 1;
      edges.push([a, b]);
      for (const n of nbrs(b)) if (!inTree[n]) frontier.push([b, n]);
    }
  } else {
    // Wilson: loop-erased random walks, which pick uniformly among all spanning trees.
    const next = new Int32Array(V);
    inTree[0] = 1;
    for (let v = 0; v < V; v++) {
      // Overwriting next[u] on a revisit erases the loop the walk just made.
      for (let u = v; !inTree[u]; u = next[u]) next[u] = pick(nbrs(u));
      for (let u = v; !inTree[u]; u = next[u]) {
        inTree[u] = 1;
        edges.push([u, next[u]]);
      }
    }
  }
  return edges;
}

/** Room n → cell index on the W × H board. */
export const cellOf = (n: number) =>
  (2 * Math.floor(n / COLS) + 1) * W + 2 * (n % COLS) + 1;

/** The board after the first `k` passages are carved. Start top-left, goal bottom-right. */
export function carve(edges: Edge[], k = edges.length): Board {
  const cells = new Uint8Array(W * H).fill(WALL);
  cells[cellOf(0)] = EMPTY;
  for (let i = 0; i < k; i++) {
    const [a, b] = [cellOf(edges[i][0]), cellOf(edges[i][1])];
    // Neighbouring rooms share a row or column, so the wall between them is the midpoint.
    cells[a] = cells[b] = cells[(a + b) / 2] = EMPTY;
  }
  return { cells, start: cellOf(0), goal: cellOf(V - 1) };
}

/** Rooms with exactly one passage. */
export function deadEnds(edges: Edge[]): number {
  const deg = new Uint8Array(V);
  for (const [a, b] of edges) (deg[a]++, deg[b]++);
  return deg.filter((d) => d === 1).length;
}

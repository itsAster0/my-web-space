export const W = 40;
export const H = 24;
export const EMPTY = 0;
export const WALL = 1;
export const MUD = 2;
export const MUD_COST = 5;

export type Algo = "bfs" | "dijkstra" | "a*";
export type Board = { cells: Uint8Array; start: number; goal: number };

export type Search = {
  /** Expansion step at which each cell joined the frontier, or -1. */
  openedAt: Int32Array;
  /** Expansion step at which each cell was taken off the frontier, or -1. */
  closedAt: Int32Array;
  g: Float64Array;
  /** Number of expansions until the goal was taken (or the frontier ran dry). */
  steps: number;
  path: number[];
  /** Real cost of the path, counting mud, or Infinity if there is none. */
  cost: number;
};

const cellCost = (c: number) => (c === MUD ? MUD_COST : 1);

/** Guess of the remaining cost. Never more than the truth, so A* stays exact. */
export function heuristic(a: number, b: number, diag: boolean): number {
  const dx = Math.abs((a % W) - (b % W));
  const dy = Math.abs(Math.floor(a / W) - Math.floor(b / W));
  return diag
    ? Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)
    : dx + dy;
}

function* neighbours(i: number, cells: Uint8Array, diag: boolean) {
  const x = i % W;
  const y = Math.floor(i / W);
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const corner = dx && dy;
      if (corner && !diag) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const n = ny * W + nx;
      if (cells[n] === WALL) continue;
      // No squeezing diagonally between two walls.
      if (corner && (cells[y * W + nx] === WALL || cells[ny * W + x] === WALL))
        continue;
      yield { n, step: corner ? Math.SQRT2 : 1 };
    }
}

/** A tiny binary min-heap keyed on [priority, tiebreak]. */
class Heap {
  items: [number, number, number][] = [];
  push(item: [number, number, number]) {
    const a = this.items;
    a.push(item);
    for (let i = a.length - 1; i > 0; ) {
      const p = (i - 1) >> 1;
      if (!less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      for (let i = 0; ; ) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && less(a[l], a[m])) m = l;
        if (r < a.length && less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return top;
  }
}
const less = (a: number[], b: number[]) =>
  a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

export function search(
  { cells, start, goal }: Board,
  algo: Algo,
  diag: boolean,
): Search {
  const N = W * H;
  const openedAt = new Int32Array(N).fill(-1);
  const closedAt = new Int32Array(N).fill(-1);
  const g = new Float64Array(N).fill(Infinity);
  const from = new Int32Array(N).fill(-1);
  // BFS counts hops and ignores mud; the others pay for every step.
  const hops = algo === "bfs";
  const heap = new Heap();
  let order = 0; // FIFO order for BFS, and the tiebreak for the others
  g[start] = 0;
  openedAt[start] = 0;
  heap.push([0, 0, start]);
  let steps = 0;
  while (heap.items.length) {
    const [, , i] = heap.pop();
    if (closedAt[i] >= 0) continue; // stale entry
    closedAt[i] = steps++;
    if (i === goal) break;
    for (const { n, step } of neighbours(i, cells, diag)) {
      const cost = g[i] + (hops ? step : step * cellCost(cells[n]));
      if (cost >= g[n] || closedAt[n] >= 0) continue;
      g[n] = cost;
      from[n] = i;
      if (openedAt[n] < 0) openedAt[n] = steps;
      if (hops) heap.push([++order, 0, n]);
      else {
        const h = algo === "a*" ? heuristic(n, goal, diag) : 0;
        // Ties go to the cell closer to the goal, which keeps A* tight.
        heap.push([cost + h, algo === "a*" ? h : ++order, n]);
      }
    }
  }
  const path: number[] = [];
  let cost = Infinity;
  if (closedAt[goal] >= 0) {
    cost = 0;
    for (let i = goal; i !== -1; i = from[i]) {
      path.push(i);
      const p = from[i];
      if (p !== -1) {
        const corner =
          p % W !== i % W && Math.floor(p / W) !== Math.floor(i / W);
        cost += (corner ? Math.SQRT2 : 1) * cellCost(cells[i]);
      }
    }
    path.reverse();
  }
  return { openedAt, closedAt, g, steps, path, cost };
}

// ---- maps ----

const at = (x: number, y: number) => y * W + x;

function blank(): Uint8Array {
  return new Uint8Array(W * H);
}

function rect(
  c: Uint8Array,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  v: number,
) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) c[at(x, y)] = v;
}

export const MAPS: Record<string, { note: string; make: () => Board }> = {
  "u-trap": {
    note: "u-shaped wall facing the start",
    make() {
      const c = blank();
      rect(c, 26, 5, 26, 18, WALL);
      rect(c, 16, 5, 26, 5, WALL);
      rect(c, 16, 18, 26, 18, WALL);
      return { cells: c, start: at(6, 12), goal: at(34, 12) };
    },
  },
  swamp: {
    note: "mud with a dry detour",
    make() {
      const c = blank();
      rect(c, 14, 0, 25, 18, MUD);
      return { cells: c, start: at(4, 9), goal: at(35, 9) };
    },
  },
  maze: {
    note: "one path, many dead ends",
    make() {
      const c = blank().fill(WALL);
      // Depth-first maze carver with a fixed seed, so the maze is the same every time.
      let seed = 7;
      const rand = () =>
        (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const stack = [[1, 1]];
      c[at(1, 1)] = EMPTY;
      while (stack.length) {
        const [x, y] = stack[stack.length - 1];
        const options = [
          [2, 0],
          [-2, 0],
          [0, 2],
          [0, -2],
        ].filter(([dx, dy]) => {
          const nx = x + dx;
          const ny = y + dy;
          return (
            nx > 0 &&
            ny > 0 &&
            nx < W - 2 &&
            ny < H - 1 &&
            c[at(nx, ny)] === WALL
          );
        });
        if (!options.length) {
          stack.pop();
          continue;
        }
        const [dx, dy] = options[Math.floor(rand() * options.length)];
        c[at(x + dx / 2, y + dy / 2)] = EMPTY;
        c[at(x + dx, y + dy)] = EMPTY;
        stack.push([x + dx, y + dy]);
      }
      return { cells: c, start: at(1, 1), goal: at(37, 21) };
    },
  },
  rooms: {
    note: "rooms and doors",
    make() {
      const c = blank();
      for (const x of [10, 20, 30]) rect(c, x, 0, x, H - 1, WALL);
      rect(c, 0, 12, W - 1, 12, WALL);
      for (const [x, y] of [
        [10, 4],
        [20, 18],
        [30, 7],
        [10, 20],
        [20, 3],
        [30, 16],
        [5, 12],
        [15, 12],
        [26, 12],
        [35, 12],
      ])
        c[at(x, y)] = EMPTY;
      return { cells: c, start: at(3, 3), goal: at(36, 20) };
    },
  },
  empty: {
    note: "open grid, no obstacles",
    make: () => ({ cells: blank(), start: at(8, 12), goal: at(31, 12) }),
  },
};

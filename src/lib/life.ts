/** Bit n set = "n neighbours". Conway's Life is B3/S23. */
export type Rule = { born: number; survive: number };
export const LIFE: Rule = { born: 1 << 3, survive: (1 << 2) | (1 << 3) };

/** Parse "b36/s23" into bitmasks. */
export function parseRule(text: string): Rule {
  const m = /^b(\d*)\/s(\d*)$/i.exec(text.trim());
  if (!m) throw new Error(`bad rule ${text}`);
  const mask = (digits: string) =>
    [...digits].reduce((acc, d) => acc | (1 << Number(d)), 0);
  return { born: mask(m[1]), survive: mask(m[2]) };
}

/** Live neighbours of cell (x, y). `wrap` joins opposite edges into a torus. */
export function neighbours(
  grid: Uint8Array,
  w: number,
  h: number,
  x: number,
  y: number,
  wrap = true,
): number {
  let n = 0;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      let nx = x + dx;
      let ny = y + dy;
      if (wrap) {
        nx = (nx + w) % w;
        ny = (ny + h) % h;
      } else if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      n += grid[ny * w + nx];
    }
  return n;
}

/** One generation under `rule`. */
export function step(
  grid: Uint8Array,
  w: number,
  h: number,
  rule: Rule = LIFE,
  wrap = true,
): Uint8Array {
  const next = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const bit = 1 << neighbours(grid, w, h, x, y, wrap);
      next[y * w + x] =
        (grid[y * w + x] ? rule.survive : rule.born) & bit ? 1 : 0;
    }
  return next;
}

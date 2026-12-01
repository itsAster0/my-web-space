// Two ways to estimate π from random numbers.

/** A dart at a uniform point of the unit square. Inside the quarter circle with probability π/4. */
export function dart(rand: () => number) {
  const x = rand();
  const y = rand();
  return { x, y, hit: x * x + y * y <= 1 };
}

/**
 * Buffon's needle: length 1, dropped on lines spaced 1 apart. It crosses a line
 * with probability 2/π. `y` is the centre's height above the line below it.
 */
export function needle(rand: () => number) {
  const y = rand();
  const a = rand() * Math.PI;
  const half = Math.sin(a) / 2;
  return { y, a, hit: y <= half || y >= 1 - half };
}

export const estimate = {
  darts: (hits: number, n: number) => (4 * hits) / n,
  needles: (hits: number, n: number) => (2 * n) / hits,
};

/** One standard deviation of each estimate after one throw; it shrinks like 1/√n. */
export const SIGMA = {
  darts: 4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4)),
  needles: Math.PI * Math.sqrt(Math.PI / 2 - 1),
};

/** The i-th term of the van der Corput sequence in `base`: i's digits mirrored after the point. */
export function radicalInverse(i: number, base: number): number {
  let x = 0;
  let f = 1 / base;
  for (; i > 0; i = Math.floor(i / base), f /= base) x += (i % base) * f;
  return x;
}

/**
 * Halton points (bases 2 and 3) spread out evenly instead of clumping, so the error
 * falls like (log n)² / n rather than 1/√n. Returns two coordinates per call.
 */
export function haltonSource() {
  let i = 0;
  let second = false;
  return () => {
    if (!second) i++;
    second = !second;
    return radicalInverse(i, second ? 2 : 3);
  };
}

/** Random-looking numbers from Rule 30's centre column, 32 cells per number. */
export function rule30Source(width = 101) {
  let row = new Uint8Array(width);
  row[width >> 1] = 1;
  const mid = width >> 1;
  return () => {
    let v = 0;
    for (let b = 0; b < 32; b++) {
      const next = new Uint8Array(width);
      for (let i = 0; i < width; i++)
        next[i] =
          (30 >> ((row[(i - 1 + width) % width] << 2) | (row[i] << 1) | row[(i + 1) % width])) & 1;
      row = next;
      v = v * 2 + row[mid];
    }
    return v / 2 ** 32;
  };
}

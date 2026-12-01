// 2D Ising model on an n × n torus, J = 1, no field, k_B = 1.

/** Onsager's critical temperature, 2 / ln(1 + √2). */
export const TC = 2 / Math.log(1 + Math.SQRT2);

/** Onsager–Yang spontaneous magnetisation of the infinite lattice. */
export const onsager = (T: number) =>
  T < TC ? (1 - Math.sinh(2 / T) ** -4) ** 0.125 : 0;

export function spins(n: number, hot: boolean, rand: () => number): Int8Array {
  return Int8Array.from({ length: n * n }, () =>
    !hot || rand() < 0.5 ? 1 : -1,
  );
}

/** One Metropolis sweep: n² attempted single-spin flips. */
export function sweep(s: Int8Array, n: number, T: number, rand: () => number) {
  // ΔE of a flip is 2·s·(sum of 4 neighbours) ∈ {−8, −4, 0, 4, 8}; only 4 and 8 can be refused.
  const p4 = Math.exp(-4 / T);
  const p8 = Math.exp(-8 / T);
  for (let k = 0; k < n * n; k++) {
    const i = Math.floor(rand() * n * n);
    const x = i % n;
    const y = (i - x) / n;
    const sum =
      s[y * n + ((x + 1) % n)] +
      s[y * n + ((x - 1 + n) % n)] +
      s[((y + 1) % n) * n + x] +
      s[((y - 1 + n) % n) * n + x];
    const dE = 2 * s[i] * sum;
    if (dE <= 0 || rand() < (dE === 4 ? p4 : p8)) s[i] = -s[i] as 1 | -1;
  }
}

export const magnetisation = (s: Int8Array) =>
  s.reduce((a, b) => a + b, 0) / s.length;

/** Energy per spin, counting each bond once. Ranges from −2 (all aligned) to 2. */
export function energy(s: Int8Array, n: number): number {
  let e = 0;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      e -= s[y * n + x] * (s[y * n + ((x + 1) % n)] + s[((y + 1) % n) * n + x]);
  return e / s.length;
}

/**
 * One Wolff cluster flip: grow a cluster of aligned spins from a random site, adding each
 * aligned neighbour with probability 1 − e^(−2/T), then flip it all. Returns its size.
 * Big clusters flip at once, so it does not slow down near T꜀ the way Metropolis does.
 */
export function wolff(s: Int8Array, n: number, T: number, rand: () => number): number {
  const p = 1 - Math.exp(-2 / T);
  const seed = Math.floor(rand() * n * n);
  const spin = s[seed];
  const stack = [seed];
  s[seed] = -spin as 1 | -1;
  let size = 1;
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % n;
    const y = (i - x) / n;
    for (const j of [
      y * n + ((x + 1) % n),
      y * n + ((x - 1 + n) % n),
      ((y + 1) % n) * n + x,
      ((y - 1 + n) % n) * n + x,
    ])
      if (s[j] === spin && rand() < p) {
        s[j] = -spin as 1 | -1; // flipping on entry marks it as visited
        stack.push(j);
        size++;
      }
  }
  return size;
}

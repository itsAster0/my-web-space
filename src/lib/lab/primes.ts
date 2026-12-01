/** isPrime[k] for 0 ≤ k ≤ n, by the sieve of Eratosthenes. */
export function sieve(n: number): Uint8Array {
  const p = new Uint8Array(n + 1).fill(1);
  p[0] = 0;
  if (n >= 1) p[1] = 0;
  for (let i = 2; i * i <= n; i++)
    if (p[i]) for (let m = i * i; m <= n; m += i) p[m] = 0;
  return p;
}

/** The sieve's moves in order: prime p crosses off m. Starts at p², since smaller multiples are already gone. */
export function sieveSteps(n: number): [number, number][] {
  const p = new Uint8Array(n + 1).fill(1);
  const out: [number, number][] = [];
  for (let i = 2; i * i <= n; i++)
    if (p[i])
      for (let m = i * i; m <= n; m += i) {
        if (p[m]) out.push([i, m]);
        p[m] = 0;
      }
  return out;
}

/** An odd size × size grid holding 1, 2, 3, … spiralling out from the centre (Ulam), row-major. */
export function spiral(size: number): Int32Array {
  const g = new Int32Array(size * size);
  let x = (size - 1) / 2;
  let y = x;
  let k = 1;
  g[y * size + x] = k++;
  // Right, up, left, down, with run lengths 1, 1, 2, 2, 3, 3, …
  const dirs = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ];
  for (let run = 1, d = 0; k <= size * size; run++)
    for (let twice = 0; twice < 2; twice++, d = (d + 1) % 4)
      for (let i = 0; i < run && k <= size * size; i++) {
        x += dirs[d][0];
        y += dirs[d][1];
        g[y * size + x] = k++;
      }
  return g;
}

/** Prime factors of n ≥ 2 in ascending order, with repeats, by trial division. */
export function factorize(n: number): number[] {
  const out: number[] = [];
  for (let p = 2; p * p <= n; p++)
    while (n % p === 0) {
      out.push(p);
      n /= p;
    }
  if (n > 1) out.push(n);
  return out;
}

/** "2 × 3² × 5", or "prime" for a prime. */
export function factorString(n: number): string {
  const f = factorize(n);
  if (f.length === 1) return "prime";
  const sup = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const counts = new Map<number, number>();
  for (const p of f) counts.set(p, (counts.get(p) ?? 0) + 1);
  return [...counts]
    .map(([p, k]) => (k === 1 ? `${p}` : `${p}${[...String(k)].map((d) => sup[+d]).join("")}`))
    .join(" × ");
}

export type Pt = [number, number];
/** One spinning circle: frequency (turns per loop), radius and starting angle. */
export type Term = { freq: number; amp: number; phase: number };

/** Resample a path to n points evenly spaced along its length, closing the loop. */
export function resample(path: Pt[], n: number): Pt[] {
  const pts = [...path, path[0]];
  const seg = pts
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  if (total === 0) return Array.from({ length: n }, () => [...path[0]] as Pt);
  const out: Pt[] = [];
  let i = 0;
  let walked = 0;
  for (let k = 0; k < n; k++) {
    const want = (k / n) * total;
    while (walked + seg[i] < want) walked += seg[i++];
    const t = seg[i] ? (want - walked) / seg[i] : 0;
    out.push([
      pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
      pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t,
    ]);
  }
  return out;
}

/**
 * Discrete Fourier transform of the points as complex numbers x + iy.
 * Returns every circle, biggest first. O(n²), plenty fast for a few hundred points.
 */
export function dft(pts: Pt[]): Term[] {
  const n = pts.length;
  const terms: Term[] = [];
  for (let k = 0; k < n; k++) {
    // Frequencies above n/2 are the same as negative ones; negatives spin backwards.
    const freq = k <= n / 2 ? k : k - n;
    let re = 0;
    let im = 0;
    for (let j = 0; j < n; j++) {
      const a = (-2 * Math.PI * freq * j) / n;
      const [x, y] = pts[j];
      re += x * Math.cos(a) - y * Math.sin(a);
      im += x * Math.sin(a) + y * Math.cos(a);
    }
    re /= n;
    im /= n;
    terms.push({ freq, amp: Math.hypot(re, im), phase: Math.atan2(im, re) });
  }
  return terms.sort((a, b) => b.amp - a.amp);
}

/** Tip of the chain of the first m circles at time t (0..1 is one loop). */
export function tip(terms: Term[], m: number, t: number): Pt {
  let x = 0;
  let y = 0;
  for (let i = 0; i < m; i++) {
    const { freq, amp, phase } = terms[i];
    const a = 2 * Math.PI * freq * t + phase;
    x += amp * Math.cos(a);
    y += amp * Math.sin(a);
  }
  return [x, y];
}

/** Average distance from the original points, as a share of the shape's size. */
export function error(terms: Term[], m: number, pts: Pt[]): number {
  const n = pts.length;
  let off = 0;
  let size = 0;
  const mx = pts.reduce((a, p) => a + p[0], 0) / n;
  const my = pts.reduce((a, p) => a + p[1], 0) / n;
  pts.forEach((p, j) => {
    const q = tip(terms, m, j / n);
    off += Math.hypot(p[0] - q[0], p[1] - q[1]);
    size += Math.hypot(p[0] - mx, p[1] - my);
  });
  return size ? off / size : 0;
}

// ---- preset shapes, roughly within the unit circle ----

export const SHAPES: Record<string, () => Pt[]> = {
  heart: () =>
    Array.from({ length: 400 }, (_, i) => {
      const t = (i / 400) * 2 * Math.PI;
      const x = 16 * Math.sin(t) ** 3;
      const y =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);
      return [x / 18, -y / 18 - 0.05] as Pt;
    }),
  square: () => [
    [-0.7, -0.7],
    [0.7, -0.7],
    [0.7, 0.7],
    [-0.7, 0.7],
  ],
  star: () =>
    Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 0.36 : 0.9;
      const a = (i / 10) * 2 * Math.PI - Math.PI / 2;
      return [r * Math.cos(a), r * Math.sin(a) + 0.06] as Pt;
    }),
  infinity: () =>
    Array.from({ length: 400 }, (_, i) => {
      const t = (i / 400) * 2 * Math.PI;
      const d = 1 + Math.sin(t) ** 2;
      return [
        (0.9 * Math.cos(t)) / d,
        (0.9 * Math.sin(t) * Math.cos(t)) / d,
      ] as Pt;
    }),
};

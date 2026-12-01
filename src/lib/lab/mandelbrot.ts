/**
 * Iterate z ↦ z² + c from z = 0. Returns a smooth escape count, or -1 if the
 * orbit stays within |z| ≤ 2 for `max` steps (treated as inside the set).
 */
export function escape(cx: number, cy: number, max: number): number {
  let x = 0;
  let y = 0;
  for (let n = 0; n < max; n++) {
    const x2 = x * x;
    const y2 = y * y;
    // Once |z| > 2 the orbit is guaranteed to diverge; 256 (=16²) just smooths the colours.
    if (x2 + y2 > 256) return n + 1 - Math.log2(Math.log2(x2 + y2) / 2);
    y = 2 * x * y + cy;
    x = x2 - y2 + cx;
  }
  return -1;
}

/** GitHub Dark accents, cycled by escape speed. */
const stops: [number, number, number][] = [
  [13, 17, 23], // #0d1117
  [68, 147, 248], // #4493f8
  [163, 113, 247], // #a371f7
  [210, 153, 34], // #d29922
  [230, 237, 243], // #e6edf3
];

export function colour(n: number): [number, number, number] {
  if (n < 0) return stops[0];
  const t = (Math.sqrt(n) * 0.18) % (stops.length - 1);
  const i = Math.floor(t);
  const f = t - i;
  const a = stops[i];
  const b = stops[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

/** The first points z₀, z₁, … of c's orbit, stopping just after it leaves |z| ≤ 2. */
export function orbit(cx: number, cy: number, max = 60): [number, number][] {
  const pts: [number, number][] = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let n = 0; n < max && x * x + y * y <= 4; n++) {
    [x, y] = [x * x - y * y + cx, 2 * x * y + cy];
    pts.push([x, y]);
  }
  return pts;
}

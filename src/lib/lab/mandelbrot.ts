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

// ---- deep zoom ----
// Past a span of about 1e-13, doubles cannot hold the view's centre. The centre lives in
// fixed point (a BigInt scaled by 2^BITS), one reference orbit is computed at that precision,
// and every pixel is iterated as a small double offset from it (perturbation theory).

/** Fixed-point fraction bits: enough for spans down to about 1e-290. */
export const BITS = 1100n;
export const DEEPEST = 1e-290;

export const toNum = (b: bigint) => Number(b >> (BITS - 60n)) / 2 ** 60;

/** A double, exactly, in fixed point. */
export function fromNum(v: number): bigint {
  if (v === 0 || !Number.isFinite(v)) return 0n;
  const e = Math.floor(Math.log2(Math.abs(v)));
  const m = Math.round(v / 2 ** (e - 52)); // 53-bit integer mantissa
  const shift = BigInt(e - 52) + BITS;
  return shift >= 0n ? BigInt(m) << shift : BigInt(m) >> -shift;
}

/** Fixed point → decimal with `digits` after the point, for links. */
export function toDec(b: bigint, digits: number): string {
  const neg = b < 0n;
  const a = neg ? -b : b;
  const ten = 10n ** BigInt(digits);
  // Round to the nearest last digit rather than truncating.
  const scaled = (a * ten + (1n << (BITS - 1n))) >> BITS;
  const frac = (scaled % ten).toString().padStart(digits, "0");
  return `${neg ? "-" : ""}${scaled / ten}.${frac}`;
}

export function fromDec(s: string): bigint | null {
  const m = /^(-)?(\d+)(?:\.(\d+))?$/.exec(s.trim());
  if (!m) return null;
  const frac = m[3] ?? "";
  const v =
    (BigInt(m[2]) << BITS) +
    (frac
      ? ((BigInt(frac) << BITS) + 10n ** BigInt(frac.length) / 2n) /
        10n ** BigInt(frac.length)
      : 0n);
  return m[1] ? -v : v;
}

/**
 * Z₀ = 0, Zₙ₊₁ = Zₙ² + C in fixed point, rounded to doubles as [re, im, re, im, …].
 * `span` sets the working precision: about 64 bits more than the view's depth.
 */
export function referenceOrbit(
  cre: bigint,
  cim: bigint,
  max: number,
  span = DEEPEST,
): Float64Array {
  const bits = BigInt(Math.min(Number(BITS), Math.ceil(-Math.log2(span)) + 64));
  const cut = BITS - bits;
  const cr = cre >> cut;
  const ci = cim >> cut;
  const read = (v: bigint) => Number(v >> (bits - 60n)) / 2 ** 60;
  const out = [0, 0];
  let x = 0n;
  let y = 0n;
  for (let n = 0; n < max; n++) {
    const x2 = (x * x) >> bits;
    const y2 = (y * y) >> bits;
    const xy = (x * y) >> bits;
    x = x2 - y2 + cr;
    y = 2n * xy + ci;
    const zr = read(x);
    const zi = read(y);
    out.push(zr, zi);
    if (zr * zr + zi * zi > 4) break;
  }
  return Float64Array.from(out);
}

/**
 * Escape count for the pixel C + δc, iterating only the offset δz from the reference:
 * δz ← 2·Zₘ·δz + δz² + δc. When |z| < |δz|, or the reference runs out, rebase onto the
 * start of the orbit (δz ← z, m ← 0), which avoids the usual perturbation glitches.
 */
export function perturbed(
  dcx: number,
  dcy: number,
  ref: Float64Array,
  max: number,
): number {
  const last = ref.length / 2 - 1;
  let dx = 0;
  let dy = 0;
  let m = 0;
  for (let n = 0; n < max; n++) {
    const zr = ref[2 * m];
    const zi = ref[2 * m + 1];
    const nx = 2 * (zr * dx - zi * dy) + dx * dx - dy * dy + dcx;
    dy = 2 * (zr * dy + zi * dx) + 2 * dx * dy + dcy;
    dx = nx;
    m++;
    const x = ref[2 * m] + dx;
    const y = ref[2 * m + 1] + dy;
    const r2 = x * x + y * y;
    if (r2 > 256) return n + 2 - Math.log2(Math.log2(r2) / 2);
    if (r2 < dx * dx + dy * dy || m === last) {
      dx = x;
      dy = y;
      m = 0;
    }
  }
  return -1;
}

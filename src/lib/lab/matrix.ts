/** [a, b, c, d] is the matrix with rows (a b) and (c d): î lands on (a, c), ĵ on (b, d). */
export type M2 = [number, number, number, number];

export const det = ([a, b, c, d]: M2) => a * d - b * c;
export const trace = ([a, , , d]: M2) => a + d;
export const apply = (
  [a, b, c, d]: M2,
  x: number,
  y: number,
): [number, number] => [a * x + b * y, c * x + d * y];

export type Eig =
  | { real: true; values: [number, number]; vectors: [number, number][] }
  | { real: false; re: number; im: number };

/** Roots of λ² − tr·λ + det = 0, and an eigenvector for each when they are real. */
export function eig(m: M2): Eig {
  const [a, b, c, d] = m;
  const half = trace(m) / 2;
  const disc = half * half - det(m);
  if (disc < 0) return { real: false, re: half, im: Math.sqrt(-disc) };
  const values: [number, number] = [
    half + Math.sqrt(disc),
    half - Math.sqrt(disc),
  ];
  const vec = (l: number): [number, number] => {
    // (A − λI)v = 0 → v is perpendicular to either row of A − λI.
    const v: [number, number] =
      Math.abs(b) > 1e-12 || Math.abs(l - a) > 1e-12
        ? [b, l - a]
        : Math.abs(c) > 1e-12 || Math.abs(l - d) > 1e-12
          ? [l - d, c]
          : [1, 0];
    const len = Math.hypot(...v);
    return len ? [v[0] / len, v[1] / len] : [1, 0];
  };
  const vectors = [vec(values[0]), vec(values[1])];
  // A multiple of I scales every vector; show the axes rather than one line twice.
  if (b === 0 && c === 0) vectors.splice(0, 2, [1, 0], [0, 1]);
  return { real: true, values, vectors };
}

/** Singular values: the semi-axes of the ellipse the unit circle maps to. */
export function singular(m: M2): [number, number] {
  const [a, b, c, d] = m;
  const s = a * a + b * b + c * c + d * d;
  const r = Math.sqrt(Math.max(0, s * s - 4 * det(m) ** 2));
  return [Math.sqrt((s + r) / 2), Math.sqrt(Math.max(0, (s - r) / 2))];
}

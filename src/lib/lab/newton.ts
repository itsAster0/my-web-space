export type C = [number, number];

/**
 * Newton's method on p(z) = Π (z − r_k), from z = x + iy. Returns the index of the
 * root it lands on (or -1 if it never settles) and the number of steps taken.
 */
export function newton(
  x: number,
  y: number,
  roots: C[],
  max = 40,
): [number, number] {
  for (let n = 0; n < max; n++) {
    // p′/p = Σ 1/(z − r_k), so the Newton step z − p/p′ is z − 1 / Σ 1/(z − r_k).
    let sr = 0;
    let si = 0;
    for (let k = 0; k < roots.length; k++) {
      const dx = x - roots[k][0];
      const dy = y - roots[k][1];
      const d = dx * dx + dy * dy;
      if (d < 1e-12) return [k, n];
      sr += dx / d;
      si -= dy / d;
    }
    const s2 = sr * sr + si * si;
    if (s2 === 0) return [-1, n];
    x -= sr / s2;
    y += si / s2;
  }
  return [-1, max];
}

/** Coefficients of Π (z − r_k), highest power first, as complex pairs. */
export function expand(roots: C[]): C[] {
  let p: C[] = [[1, 0]];
  for (const [rx, ry] of roots) {
    const q: C[] = [...p.map((c) => [c[0], c[1]] as C), [0, 0]];
    // q = p·z − r·p
    for (let i = 0; i < p.length; i++) {
      q[i + 1][0] -= rx * p[i][0] - ry * p[i][1];
      q[i + 1][1] -= rx * p[i][1] + ry * p[i][0];
    }
    p = q;
  }
  return p;
}

/** The points z₀, z₁, … Newton's method visits, until it lands on a root or runs out of steps. */
export function newtonOrbit(x: number, y: number, roots: C[], max = 40): C[] {
  const pts: C[] = [[x, y]];
  for (let n = 0; n < max; n++) {
    let sr = 0;
    let si = 0;
    for (const [rx, ry] of roots) {
      const dx = x - rx;
      const dy = y - ry;
      const d = dx * dx + dy * dy;
      if (d < 1e-12) return pts;
      sr += dx / d;
      si -= dy / d;
    }
    const s2 = sr * sr + si * si;
    if (s2 === 0) return pts;
    x -= sr / s2;
    y += si / s2;
    pts.push([x, y]);
  }
  return pts;
}

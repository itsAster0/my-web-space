// Double pendulum, both arms 1 m and both bobs 1 kg. State: [θ₁, θ₂, ω₁, ω₂].
export type S = [number, number, number, number];
export type Integrator = "euler" | "symplectic" | "rk4";
export const G = 9.81;

/** Angular accelerations from the Euler–Lagrange equations. */
function accel([t1, t2, w1, w2]: S): [number, number] {
  const d = t1 - t2;
  const den = 3 - Math.cos(2 * d);
  return [
    (-3 * G * Math.sin(t1) -
      G * Math.sin(t1 - 2 * t2) -
      2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) /
      den,
    (2 *
      Math.sin(d) *
      (2 * w1 * w1 + 2 * G * Math.cos(t1) + w2 * w2 * Math.cos(d))) /
      den,
  ];
}

const f = (s: S): S => [s[2], s[3], ...accel(s)];
const add = (a: S, b: S, h: number): S => [
  a[0] + b[0] * h,
  a[1] + b[1] * h,
  a[2] + b[2] * h,
  a[3] + b[3] * h,
];

export function step(s: S, h: number, how: Integrator): S {
  if (how === "euler") return add(s, f(s), h);
  if (how === "symplectic") return midpoint(s, h);
  const k1 = f(s);
  const k2 = f(add(s, k1, h / 2));
  const k3 = f(add(s, k2, h / 2));
  const k4 = f(add(s, k3, h));
  return s.map(
    (v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]),
  ) as S;
}

/**
 * Hamilton's equations in canonical coordinates (θ, p), where p = M(θ)·ω.
 * Symplectic methods only conserve energy well in these coordinates, not in (θ, ω).
 */
function hamilton([t1, t2, p1, p2]: S): S {
  const d = t1 - t2;
  const sn = Math.sin(d);
  const cs = Math.cos(d);
  const den = 1 + sn * sn;
  const c1 = (p1 * p2 * sn) / den;
  const c2 =
    ((p1 * p1 + 2 * p2 * p2 - 2 * p1 * p2 * cs) * Math.sin(2 * d)) /
    (2 * den * den);
  return [
    (p1 - p2 * cs) / den,
    (2 * p2 - p1 * cs) / den,
    -2 * G * Math.sin(t1) - c1 + c2,
    -G * Math.sin(t2) + c1 - c2,
  ];
}

/** Implicit midpoint rule on (θ, p), solved by fixed-point iteration. Symplectic for any Hamiltonian. */
function midpoint([t1, t2, w1, w2]: S, h: number): S {
  const c = Math.cos(t1 - t2);
  const y: S = [t1, t2, 2 * w1 + c * w2, c * w1 + w2];
  let next = y;
  for (let i = 0; i < 8; i++) {
    const mid = y.map((v, k) => (v + next[k]) / 2) as S;
    next = add(y, hamilton(mid), h);
  }
  // Back to angular velocities: ω = M⁻¹ p.
  const [n1, n2, p1, p2] = next;
  const cn = Math.cos(n1 - n2);
  const det = 2 - cn * cn;
  return [n1, n2, (p1 - cn * p2) / det, (2 * p2 - cn * p1) / det];
}

/** Total energy, kinetic plus potential, in joules. Exactly conserved by the real system. */
export function energy([t1, t2, w1, w2]: S): number {
  const T = w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * Math.cos(t1 - t2);
  const U = -2 * G * Math.cos(t1) - G * Math.cos(t2);
  return T + U;
}

/** Bob positions, y down, pivot at the origin. */
export function bobs([t1, t2]: S): [number, number, number, number] {
  const x1 = Math.sin(t1);
  const y1 = Math.cos(t1);
  return [x1, y1, x1 + Math.sin(t2), y1 + Math.cos(t2)];
}

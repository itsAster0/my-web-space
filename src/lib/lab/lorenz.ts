export type Vec3 = [number, number, number];
export type Params = { sigma: number; rho: number; beta: number };

/** Lorenz's 1963 parameters, the ones that give the butterfly. */
export const CLASSIC: Params = { sigma: 10, rho: 28, beta: 8 / 3 };

function deriv([x, y, z]: Vec3, { sigma, rho, beta }: Params): Vec3 {
  return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z];
}

/** One fourth-order Runge–Kutta step of the Lorenz system. */
export function lorenzStep(p: Vec3, dt: number, k: Params = CLASSIC): Vec3 {
  const add = (a: Vec3, b: Vec3, s: number): Vec3 => [
    a[0] + b[0] * s,
    a[1] + b[1] * s,
    a[2] + b[2] * s,
  ];
  const k1 = deriv(p, k);
  const k2 = deriv(add(p, k1, dt / 2), k);
  const k3 = deriv(add(p, k2, dt / 2), k);
  const k4 = deriv(add(p, k3, dt), k);
  return [
    p[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    p[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    p[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
  ];
}

export const distance = (a: Vec3, b: Vec3) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

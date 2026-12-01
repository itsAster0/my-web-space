// The Riemann zeta function, its zeros, and the primes they encode.
export type Cx = [number, number];

// B₂, B₄, …, B₂₀ divided by (2k)!, for the Euler–Maclaurin tail.
const B = [
  1 / 6,
  -1 / 30,
  1 / 42,
  -1 / 30,
  5 / 66,
  -691 / 2730,
  7 / 6,
  -3617 / 510,
  43867 / 798,
  -174611 / 330,
];
const FACT = (() => {
  const f = [1];
  for (let i = 1; i <= 20; i++) f.push(f[i - 1] * i);
  return f;
})();
const C = B.map((b, k) => b / FACT[2 * k + 2]);

const mul = ([a, b]: Cx, [c, d]: Cx): Cx => [a * c - b * d, a * d + b * c];
const div = ([a, b]: Cx, [c, d]: Cx): Cx => {
  const q = c * c + d * d;
  return [(a * c + b * d) / q, (b * c - a * d) / q];
};
/** n^(−s) for real n > 0. */
const powNeg = (n: number, s: number, t: number): Cx => {
  const m = n ** -s;
  const a = t * Math.log(n);
  return [m * Math.cos(a), -m * Math.sin(a)];
};

/**
 * ζ(σ + it) by Euler–Maclaurin summation: a finite sum plus a correction from the
 * integral and ten Bernoulli terms. Accurate to about 1e-10 for |t| up to a few hundred,
 * and valid for every s ≠ 1, not just Re s > 1 where the series Σ n⁻ˢ converges.
 */
export function zeta(s: number, t: number): Cx {
  const N = Math.ceil(Math.abs(t) / 2) + 10;
  let re = 0;
  let im = 0;
  for (let n = 1; n < N; n++) {
    const [a, b] = powNeg(n, s, t);
    re += a;
    im += b;
  }
  const Ns = powNeg(N, s, t);
  // N^(1−s) / (s − 1) + N^(−s) / 2
  const [ia, ib] = div([N * Ns[0], N * Ns[1]], [s - 1, t]);
  re += ia + Ns[0] / 2;
  im += ib + Ns[1] / 2;
  // Σ B₂ₖ/(2k)! · s(s+1)…(s+2k−2) · N^(−s−2k+1)
  let poch: Cx = [s, t];
  let Np: Cx = [Ns[0] / N, Ns[1] / N];
  for (let k = 0; k < C.length; k++) {
    if (k > 0) {
      poch = mul(mul(poch, [s + 2 * k - 1, t]), [s + 2 * k, t]);
      Np = [Np[0] / (N * N), Np[1] / (N * N)];
    }
    const [pa, pb] = mul(poch, Np);
    re += C[k] * pa;
    im += C[k] * pb;
  }
  return [re, im];
}

/** Riemann–Siegel θ(t), from Stirling's series. Accurate for t ≳ 5. */
export const theta = (t: number) =>
  (t / 2) * Math.log(t / (2 * Math.PI)) -
  t / 2 -
  Math.PI / 8 +
  1 / (48 * t) +
  7 / (5760 * t ** 3);

/** Z(t) = e^(iθ(t)) ζ(½ + it): real, with the same zeros as ζ on the critical line. */
export function Z(t: number): number {
  const [a, b] = zeta(0.5, t);
  const th = theta(t);
  return a * Math.cos(th) - b * Math.sin(th);
}

/** Heights γ of the zeros ½ + iγ with 10 < γ < T, from sign changes of Z. */
export function zeros(T: number, step = 0.05): number[] {
  const out: number[] = [];
  let a = 10;
  let za = Z(a);
  for (let b = a + step; b <= T; b += step) {
    const zb = Z(b);
    if (za * zb < 0) {
      let lo = a;
      let hi = b;
      let zlo = za;
      for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2;
        const zm = Z(mid);
        if (zm * zlo < 0) hi = mid;
        else {
          lo = mid;
          zlo = zm;
        }
      }
      out.push((lo + hi) / 2);
    }
    a = b;
    za = zb;
  }
  return out;
}

/** Chebyshev's ψ(x) = Σ ln p over prime powers pᵏ ≤ x: a staircase that jumps at each one. */
export function psi(x: number): number {
  let sum = 0;
  for (let n = 2; n <= x; n++) {
    // n is a prime power pᵏ exactly when its smallest prime factor divides it all the way.
    let p = 2;
    while (n % p) p++;
    let m = n;
    while (m % p === 0) m /= p;
    if (m === 1) sum += Math.log(p);
  }
  return sum;
}

/**
 * Riemann's explicit formula truncated to the given zeros:
 * ψ(x) ≈ x − Σ_ρ x^ρ/ρ − ln 2π − ½ ln(1 − x⁻²), each zero paired with its conjugate.
 */
export function explicit(x: number, gammas: number[]): number {
  let v = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - x ** -2);
  const r = Math.sqrt(x);
  const L = Math.log(x);
  for (const g of gammas)
    v -=
      (2 * r * (0.5 * Math.cos(g * L) + g * Math.sin(g * L))) / (0.25 + g * g);
  return v;
}

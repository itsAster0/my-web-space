import { byline, featured, parseFeed } from "../src/lib/reading.ts";
import { fuzzyFilter, fuzzyScore, scoreToken } from "../src/lib/fuzzy.ts";
import {
  buildDataPoint,
  dailyVisitorId,
  normalizePath,
  parsePayload,
  parseUserAgent,
  referrerHost,
  truncateUtf8,
} from "../src/lib/analytics.ts";
// Self-checks for the lab's pure modules. Run with `pnpm test`.
import assert from "node:assert/strict";
import { calc } from "../src/lib/calc.ts";
import { caStep, spacetime } from "../src/lib/lab/ca.ts";
import { huffman } from "../src/lib/lab/huffman.ts";
import {
  energy as isingEnergy,
  magnetisation,
  onsager,
  spins,
  sweep,
  TC,
} from "../src/lib/lab/ising.ts";
import { det, eig, apply, singular, type M2 } from "../src/lib/lab/matrix.ts";
import { carve, deadEnds, generate, V, type Gen } from "../src/lib/lab/maze.ts";
import { dart, estimate, needle } from "../src/lib/lab/montecarlo.ts";
import { expand, newton, newtonOrbit, type C } from "../src/lib/lab/newton.ts";
import { search } from "../src/lib/lab/paths.ts";
import {
  energy,
  step,
  type Integrator,
  type S,
} from "../src/lib/lab/pendulum.ts";
import {
  factorString,
  factorize,
  sieve,
  sieveSteps,
  spiral,
} from "../src/lib/lab/primes.ts";
import {
  minimalSize,
  parse,
  subset,
  thompson,
  trace,
} from "../src/lib/lab/regex.ts";
import { mulberry32 } from "../src/lib/lab/rng.ts";
import { wolff } from "../src/lib/lab/ising.ts";
import { backtrack } from "../src/lib/lab/regex.ts";
import { explicit, psi, Z, zeros, zeta } from "../src/lib/lab/zeta.ts";
import {
  escape,
  fromDec,
  fromNum,
  perturbed,
  referenceOrbit,
  toDec,
  toNum,
} from "../src/lib/lab/mandelbrot.ts";
import {
  haltonSource,
  radicalInverse,
  rule30Source,
} from "../src/lib/lab/montecarlo.ts";

const near = (a: number, b: number, tol: number, msg?: string) =>
  assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);

// calc
assert.equal(calc("0.1 + 0.2"), 0.1 + 0.2);
assert.equal(calc("2^53 + 1"), 2 ** 53);
assert.equal(calc("-2^2"), -4);
assert.equal(calc("2^-1"), 0.5);
assert.equal(calc("2^3^2"), 512);
assert.equal(calc("(1 + 2) * 3 % 4"), 1);
assert.ok(Object.is(calc("-0"), -0));
assert.equal(calc("1e308 * 10"), Infinity);
assert.ok(Number.isNaN(calc("0 / 0")));
assert.equal(calc("sqrt(2)^2"), 2.0000000000000004);
assert.equal(calc("pi"), Math.PI);
assert.equal(calc("Infinity"), Infinity);
for (const bad of ["", "1 +", "(1", "1)", "foo", "2 3", "cd /lab", "float 0.1"])
  assert.equal(calc(bad), null, bad);

// elementary automata
const one = new Uint8Array(11);
one[5] = 1;
const r30 = spacetime(one, 30, 3).map((r) => r.join(""));
assert.deepEqual(r30, ["00000100000", "00001110000", "00011001000"]);
assert.equal(caStep(new Uint8Array([1, 1, 1]), 0).join(""), "000");

// maze: every generator gives a spanning tree, and A* walks it
for (const gen of ["dfs", "kruskal", "prim", "wilson"] as Gen[]) {
  const edges = generate(gen, mulberry32(1));
  assert.equal(edges.length, V - 1, gen);
  const board = carve(edges);
  const r = search(board, "a*", false);
  assert.ok(r.path.length > 0, `${gen} solvable`);
  assert.ok(deadEnds(edges) > 0);
}

// newton
const cube: C[] = [0, 1, 2].map((k) => [
  Math.cos((2 * Math.PI * k) / 3),
  Math.sin((2 * Math.PI * k) / 3),
]);
assert.equal(newton(2, 0, cube)[0], 0);
assert.equal(newton(-0.6, 0.9, cube)[0], 1);
// z³ − 2z + 2: 0 → 1 → 0 → … never converges
const cyc: C[] = [
  [-1.76929235, 0],
  [0.88464618, 0.58974281],
  [0.88464618, -0.58974281],
];
assert.equal(newton(0, 0, cyc)[0], -1);
{
  const o = newtonOrbit(0, 0, cyc, 4).map(([x]) => Math.round(x * 1e6) / 1e6);
  assert.deepEqual(o.slice(0, 3), [0, 1, 0]);
  const last = newtonOrbit(2, 0, cube).at(-1)!;
  near(last[0], 1, 1e-6, "orbit ends on the root");
}
const co = expand(cyc).map(([re]) => +re.toFixed(5) + 0);
assert.deepEqual(co, [1, 0, -2, 2]);

// pendulum: energy drift by integrator
const s0: S = [2, 2.5, 0, 0];
const drift: Record<string, number> = {};
for (const how of ["euler", "symplectic", "rk4"] as Integrator[]) {
  let s = s0;
  let worst = 0;
  for (let i = 0; i < 2000; i++) {
    s = step(s, 0.005, how);
    worst = Math.max(worst, Math.abs(energy(s) - energy(s0)));
  }
  drift[how] = worst;
}
console.log("pendulum max |ΔE| over 10 s, dt 0.005:", drift);
assert.ok(
  drift.rk4 < 0.05 &&
    drift.euler > drift.symplectic &&
    drift.symplectic > drift.rk4,
);

// huffman
const h = huffman("abracadabra");
assert.equal(h.bits, 23);
const kraft = [...h.codes.values()].reduce((a, c) => a + 2 ** -c.length, 0);
assert.equal(kraft, 1);
assert.ok(h.entropy <= h.avg && h.avg < h.entropy + 1);
const codes = [...h.codes.values()];
for (const a of codes)
  for (const b of codes)
    if (a !== b) assert.ok(!b.startsWith(a), "prefix-free");
assert.equal(huffman("aaaa").bits, 4);
assert.equal(huffman("").root, null);

// regex: agrees with JS RegExp on every short string
function* words(alpha: string, max: number): Generator<string> {
  yield "";
  let layer = [""];
  for (let l = 1; l <= max; l++) {
    layer = layer.flatMap((w) => [...alpha].map((c) => w + c));
    yield* layer;
  }
}
for (const pat of [
  "(a|b)*abb",
  "a*b+c?",
  "(ab|a)*",
  "",
  "a|",
  "((a))*",
  "(a|b)*a(a|b)(a|b)",
  "a\\*",
]) {
  const nfa = thompson(parse(pat));
  const dfa = subset(nfa);
  const js = new RegExp(`^(?:${pat})$`);
  for (const w of words("abc*", 6)) {
    const want = js.test(w);
    assert.equal(
      trace(nfa, w).at(-1)!.has(nfa.accept),
      want,
      `nfa ${pat} ${w}`,
    );
    let q: number | undefined = 0;
    for (const c of w) q = q === undefined ? undefined : dfa.trans[q][c];
    assert.equal(q !== undefined && dfa.accept[q], want, `dfa ${pat} ${w}`);
    assert.equal(backtrack(parse(pat), w).match, want, `backtrack ${pat} ${w}`);
  }
}
{
  const d = subset(thompson(parse("(a|b)*abb")));
  assert.equal(d.sets.length, 5);
  assert.equal(minimalSize(d), 4);
}
{
  const d = subset(thompson(parse("(a|b)*a(a|b)(a|b)")));
  assert.equal(d.sets.length, 9);
  assert.equal(minimalSize(d), 8);
}
for (const bad of ["(a", "a)", "*a", "a\\"])
  assert.throws(() => parse(bad), bad);
assert.throws(
  () => subset(thompson(parse("(a|b)*a" + "(a|b)".repeat(12)))),
  /more than/,
);

// ising
near(TC, 2.269185, 1e-6);
assert.equal(isingEnergy(new Int8Array(64).fill(1), 8), -2);
{
  const rand = mulberry32(2);
  const cold = spins(32, false, rand);
  for (let i = 0; i < 300; i++) sweep(cold, 32, 1.5, rand);
  near(Math.abs(magnetisation(cold)), onsager(1.5), 0.03, "ordered");
  const hot = spins(32, true, rand);
  for (let i = 0; i < 300; i++) sweep(hot, 32, 4, rand);
  assert.ok(Math.abs(magnetisation(hot)) < 0.2, "disordered");
  // Wolff reaches the same ordered state from a random start.
  const w = spins(32, true, rand);
  for (let flipped = 0; flipped < 300 * 32 * 32; )
    flipped += wolff(w, 32, 1.5, rand);
  near(Math.abs(magnetisation(w)), onsager(1.5), 0.03, "wolff ordered");
}

// monte carlo
{
  const rand = mulberry32(3);
  let hd = 0;
  let hn = 0;
  const N = 1_000_000;
  for (let i = 0; i < N; i++) {
    hd += +dart(rand).hit;
    hn += +needle(rand).hit;
  }
  near(estimate.darts(hd, N), Math.PI, 0.01, "darts");
  near(estimate.needles(hn, N), Math.PI, 0.015, "needles");
}
assert.deepEqual(
  [1, 2, 3, 4].map((i) => radicalInverse(i, 2)),
  [0.5, 0.25, 0.75, 0.125],
);
{
  // Quasi-random points beat 1/√n by a wide margin at the same n.
  const q = haltonSource();
  let h = 0;
  for (let i = 0; i < 100_000; i++) h += +dart(q).hit;
  near(estimate.darts(h, 100_000), Math.PI, 2e-3, "halton");
  const r30 = rule30Source();
  let sum = 0;
  for (let i = 0; i < 2000; i++) sum += r30();
  near(sum / 2000, 0.5, 0.03, "rule 30 mean");
}

// matrix
for (const m of [
  [2, 1, 1, 2],
  [1, 1, 0, 1],
  [3, 0, 0, 3],
  [0, -1, 1, 0],
  [1, 2, 2, 4],
] as M2[]) {
  const e = eig(m);
  if (e.real)
    e.values.forEach((l, i) => {
      const [x, y] = e.vectors[i];
      const [ax, ay] = apply(m, x, y);
      near(ax, l * x, 1e-9, `Av=λv ${m}`);
      near(ay, l * y, 1e-9, `Av=λv ${m}`);
    });
  const [s1, s2] = singular(m);
  near(s1 * s2, Math.abs(det(m)), 1e-9, `σ₁σ₂ ${m}`);
}
assert.equal(eig([0, -1, 1, 0]).real, false);

// primes
assert.equal(
  sieve(100).reduce((a, b) => a + b, 0),
  25,
);
assert.equal(
  sieve(1_000_000).reduce((a, b) => a + b, 0),
  78498,
);
assert.equal(new Set(sieveSteps(100).map(([, m]) => m)).size, 100 - 1 - 25);
assert.deepEqual([...spiral(3)], [5, 4, 3, 6, 1, 2, 7, 8, 9]);
assert.deepEqual([...spiral(201)].sort((a, b) => a - b).at(-1), 201 * 201);

assert.deepEqual(factorize(2026), [2, 1013]);
assert.equal(factorString(2026), "2 × 1013");
assert.equal(factorString(360), "2³ × 3² × 5");
assert.equal(factorString(1013), "prime");

{
  // The classic blow-up: each extra a doubles the backtracking work.
  const b = backtrack(parse("(a|a)*b"), "a".repeat(16));
  assert.ok(!b.match && b.steps > 65536, `backtrack steps ${b.steps}`);
  const nfa = thompson(parse("(a|a)*b"));
  const work = trace(nfa, "a".repeat(16)).reduce((n, set) => n + set.size, 0);
  assert.ok(work < 200, `nfa work ${work}`);
}

{
  // Fixed point round-trips.
  for (const v of [0.25, -1.75, 0.1])
    near(toNum(fromNum(v)) / v, 1, 1e-12, `fixed ${v}`);
  // Tiny offsets are exact too (scale up before reading back).
  for (const v of [1e-200, -3.3e-250]) {
    const k = Math.ceil(-Math.log2(Math.abs(v)));
    near(toNum(fromNum(v) << BigInt(k)) / (v * 2 ** k), 1, 1e-12, `fixed ${v}`);
  }
  assert.equal(
    toDec(fromDec("-0.743643887037158704752191506114774")!, 33),
    "-0.743643887037158704752191506114774",
  );
  // Perturbation agrees with direct iteration where doubles still suffice.
  const C = [-0.743643887037151, 0.13182590420533];
  const span = 1e-6;
  const ref = referenceOrbit(fromNum(C[0]), fromNum(C[1]), 2000);
  const rand = mulberry32(11);
  let same = 0;
  for (let k = 0; k < 400; k++) {
    const dx = (rand() - 0.5) * span;
    const dy = (rand() - 0.5) * span;
    const a = escape(C[0] + dx, C[1] + dy, 2000);
    const b = perturbed(dx, dy, ref, 2000);
    if ((a < 0 && b < 0) || Math.abs(a - b) < 0.01) same++;
  }
  assert.ok(same >= 396, `perturbation matches direct: ${same}/400`);
  // Far past double precision, it agrees with exact fixed-point iteration.
  const BITS = 1100n;
  const exact = (cre: bigint, cim: bigint, max: number) => {
    let x = 0n;
    let y = 0n;
    for (let n = 0; n < max; n++) {
      const x2 = (x * x) >> BITS;
      const y2 = (y * y) >> BITS;
      const xy = (x * y) >> BITS;
      x = x2 - y2 + cre;
      y = 2n * xy + cim;
      const r = toNum(x) ** 2 + toNum(y) ** 2;
      if (r > 256) return n;
    }
    return -1;
  };
  const cre = fromDec("-0.743643887037158704752191506114774")!;
  const cim = fromDec("0.131825904205311970493132056385139")!;
  const deepRef = referenceOrbit(cre, cim, 9000);
  const seen = new Set<number>();
  for (let k = 0; k < 6; k++) {
    const dx = (k - 3) * 1e-18;
    const dy = (k % 3) * 1e-18;
    const want = exact(cre + fromNum(dx), cim + fromNum(dy), 9000);
    const got = perturbed(dx, dy, deepRef, 9000);
    assert.equal(got < 0 ? -1 : Math.floor(got) + 1, want, `deep pixel ${k}`);
    seen.add(want);
  }
  assert.ok(seen.size > 1, "deep zoom has detail");
}

{
  near(zeta(2, 0)[0], Math.PI ** 2 / 6, 1e-12, "ζ(2)");
  near(zeta(0, 0)[0], -0.5, 1e-12, "ζ(0)");
  near(zeta(-1, 0)[0], -1 / 12, 1e-12, "ζ(−1)");
  near(zeta(0.5, 0)[0], -1.4603545088095868, 1e-10, "ζ(½)");
  const [a, b] = zeta(0.5, 14.134725141734693);
  assert.ok(Math.hypot(a, b) < 1e-8, "first zero");
  near(Math.abs(Z(14.134725141734693)), 0, 1e-8, "Z at first zero");
  const zs = zeros(100);
  assert.equal(zs.length, 29, "N(100) = 29");
  [14.134725142, 21.022039639, 25.01085758, 30.424876126, 32.935061588].forEach(
    (g, i) => near(zs[i], g, 1e-7, `zero ${i + 1}`),
  );
  // With enough zeros, the explicit formula lands on the prime staircase.
  const many = zeros(250);
  near(explicit(20.5, many), psi(20.5), 0.3, "explicit formula at 20.5");
  near(psi(10), Math.log(2 * 2 * 2 * 3 * 3 * 5 * 7), 1e-12, "ψ(10)");
}

{
  const xml = `<rss><channel><item><title>A &amp; B &#39;x&#39;</title><link>https://www.ex.com/a</link><pubDate>Tue, 01 Dec 2026 15:53:59 GMT</pubDate><category>rust</category></item><item><title>old</title><link>https://ex.org/b</link><pubDate>Mon, 02 Mar 2026 10:00:00 GMT</pubDate></item><item><title>bad</title><link>javascript:alert(1)</link></item></channel></rss>`;
  const got = parseFeed(xml);
  assert.equal(got.length, 2);
  assert.deepEqual(got[0], {
    title: "A & B 'x'",
    href: "https://www.ex.com/a",
    host: "ex.com",
    date: "2026-12-01",
    tags: ["rust"],
  });
  assert.equal(got[1].date, "2026-03-02");
  assert.deepEqual(featured(got), got);
  const pin = { ...got[1], tags: ["featured", "math"] };
  assert.deepEqual(featured([got[0], pin]), [pin]);
  assert.equal(byline(pin), "ex.org · #math");
}

// analytics
{
  assert.equal(normalizePath("/"), "/");
  assert.equal(normalizePath("/lab/mandelbrot/"), "/lab/mandelbrot");
  assert.equal(normalizePath("/lab//zeta?x=1#top"), "/lab/zeta");
  assert.equal(normalizePath("not-a-path"), "");

  assert.equal(
    referrerHost("https://news.ycombinator.com/item?id=1", "aster0.dev"),
    "news.ycombinator.com",
  );
  assert.equal(
    referrerHost("https://www.github.com/itsAster0", "aster0.dev"),
    "github.com",
  );
  assert.equal(referrerHost("https://aster0.dev/lab", "aster0.dev"), "");
  assert.equal(referrerHost("https://www.aster0.dev/", "aster0.dev"), "");
  assert.equal(referrerHost("javascript:alert(1)", "aster0.dev"), "");

  assert.deepEqual(
    parseUserAgent(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
    ),
    { device: "desktop", browser: "safari", os: "macos" },
  );
  assert.deepEqual(
    parseUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1",
    ),
    { device: "mobile", browser: "chrome", os: "ios" },
  );
  assert.deepEqual(
    parseUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0",
    ),
    { device: "desktop", browser: "edge", os: "windows" },
  );
  assert.deepEqual(
    parseUserAgent(
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
    ),
    { device: "mobile", browser: "chrome", os: "android" },
  );
  assert.deepEqual(
    parseUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)"),
    {
      device: "bot",
      browser: "other",
      os: "other",
    },
  );

  const multi = "é".repeat(60); // 120 UTF-8 bytes
  assert.ok(new TextEncoder().encode(truncateUtf8(multi, 96)).byteLength <= 96);
  assert.equal(truncateUtf8(multi, 96).length, 48);

  assert.equal(parsePayload(null), null);
  assert.equal(parsePayload({ event: "click", path: "/" }), null);
  assert.equal(parsePayload({ event: "pageview", path: "bad" }), null);
  assert.deepEqual(
    parsePayload({
      event: "pageview",
      path: "/reading/",
      referrer: "https://lobste.rs/s/abc",
      utmSource: "rss",
      width: 1440.4,
      height: 900,
    }),
    {
      event: "pageview",
      path: "/reading",
      referrer: "https://lobste.rs/s/abc",
      utmSource: "rss",
      error: "",
      width: 1440,
      height: 900,
    },
  );

  const dp = buildDataPoint({
    event: "error",
    path: "/lab/mandelbrot/",
    referrer: "https://aster0.dev/",
    ownHost: "aster0.dev",
    country: "IN",
    colo: "MAA",
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0",
    visitor: "0123456789abcdef",
    error: "TypeError: boom\n  at render",
    width: 1280,
    height: 720,
  });
  assert.deepEqual(dp, {
    indexes: ["/lab/mandelbrot"],
    blobs: [
      "error",
      "/lab/mandelbrot",
      "",
      "IN",
      "MAA",
      "desktop",
      "firefox",
      "linux",
      "",
      "0123456789abcdef",
      "TypeError: boom at render",
    ],
    doubles: [1, 1280, 720],
  });

  const d1 = new Date("2026-12-01T10:00:00Z");
  const d2 = new Date("2026-12-02T10:00:00Z");
  const v1 = await dailyVisitorId("203.0.113.1", "UA", "aster0.dev", d1);
  const v1Same = await dailyVisitorId("203.0.113.1", "UA", "aster0.dev", d1);
  const v2 = await dailyVisitorId("203.0.113.1", "UA", "aster0.dev", d2);
  assert.equal(v1.length, 16);
  assert.equal(v1, v1Same);
  assert.notEqual(v1, v2);
  assert.equal(await dailyVisitorId("", "UA", "aster0.dev", d1), "");
}

// fuzzy
{
  // Optimal alignment picks contiguous boundary match over greedy scattered letters.
  assert.ok(
    scoreToken("cellular automata /lab/automata", "lab") >
      scoreToken("cellular automata b", "lab"),
  );
  // Exact prefix beats mid-string match.
  assert.ok(
    scoreToken("Prime numbers", "prime") >
      scoreToken("Riemann prime staircase", "prime"),
  );
  // Abbreviations / subsequences match.
  assert.ok(fuzzyScore("Mandelbrot set", "mndlb") > 0);
  assert.ok(fuzzyScore("Double pendulum", "dp") > 0);
  // Multi-word out-of-order matching.
  assert.ok(fuzzyScore("Riemann zeta · math.NT · 1859", "1859 zeta") > 0);
  assert.equal(fuzzyScore("Riemann zeta", "zeta missing"), -Infinity);
  // Typo tolerance catches single-edit misspellings & transpositions, ranked below exact matches.
  const exact = scoreToken("Fourier epicycles", "fourier");
  const typo1 = scoreToken("Fourier epicycles", "forier");
  const typo2 = scoreToken("Fourier epicycles", "fouirer");
  const exactM = scoreToken("Mandelbrot set", "mandelbrot");
  const typo3 = scoreToken("Mandelbrot set", "mandelbort");
  assert.ok(typo1 > -Infinity && typo1 < exact);
  assert.ok(typo2 > -Infinity && typo2 < exact);
  assert.ok(typo3 > -Infinity && typo3 < exactM);
  assert.equal(scoreToken("Mandelbrot set", "zzzzz"), -Infinity);

  // Weighted multi-field filter ranks title matches above blurb matches and supports cross-field tokens.
  const items = [
    {
      title: "Conway's Game of Life",
      field: "cs.FL",
      blurb: "cellular automaton",
    },
    {
      title: "Mandelbrot set",
      field: "math.DS",
      blurb: "iterated complex fractal",
    },
    { title: "Riemann zeta", field: "math.NT", blurb: "primes and zeros" },
  ];
  const fields = [
    { value: (x: (typeof items)[number]) => x.title, weight: 2 },
    { value: (x: (typeof items)[number]) => x.field, weight: 1.3 },
    { value: (x: (typeof items)[number]) => x.blurb, weight: 1 },
  ];
  assert.deepEqual(
    fuzzyFilter(items, "math prime", fields).map((x) => x.title),
    ["Riemann zeta"],
  );
  assert.deepEqual(
    fuzzyFilter(items, "mandelbot", fields).map((x) => x.title),
    ["Mandelbrot set"],
  );
  assert.equal(fuzzyFilter(items, "   ", fields).length, 3);
}
console.log("lab checks passed");

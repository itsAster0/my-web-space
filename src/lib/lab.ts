/**
 * Interactive notes under /lab, in reading order. `field` is the closest arXiv
 * category; `spec` is the one-line result each note is about.
 */
export const labPages = [
  {
    href: "/lab/mandelbrot",
    title: "Mandelbrot set",
    blurb:
      "Iterate z ↦ z² + c from every point in the complex plane and zoom into its fractal boundary.",
    field: "math.DS",
    spec: "zₙ₊₁ = zₙ² + c · escapes once |z| > 2 · dim ∂M = 2",
    glyph: "mandelbrot",
    year: 1980,
    related: [
      {
        href: "/lab/newton",
        why: "another iterated complex map whose basins form fractal borders",
      },
      {
        href: "/lab/float",
        why: "standard 64-bit floats run out of precision near ×10¹⁴",
      },
    ],
    challenge: "zoom past ×1,000,000",
  },
  {
    href: "/lab/newton",
    title: "Newton fractal",
    blurb:
      "Move the roots of a complex polynomial and see which root Newton's method reaches from each starting point.",
    field: "math.DS",
    spec: "z ← z − p(z)/p′(z) · quadratic convergence near a simple root",
    glyph: "newton",
    year: 1879,
    related: [
      {
        href: "/lab/mandelbrot",
        why: "colours each point in the complex plane by the fate of its orbit",
      },
      {
        href: "/lab/lorenz",
        why: "basins and attractors in a continuous flow rather than a discrete map",
      },
    ],
    challenge: "find a starting point that never converges to a root",
  },
  {
    href: "/lab/fourier",
    title: "Fourier epicycles",
    blurb:
      "Sketch a closed curve to reconstruct it from rotating circles, then drop terms to see how it degrades.",
    field: "math.CA",
    spec: "Xₖ = Σ xₙ e^(−2πikn/N) · DFT O(N²), FFT O(N log N)",
    glyph: "fourier",
    year: 1822,
    related: [
      {
        href: "/lab/matrix",
        why: "the discrete Fourier transform is a linear change of basis",
      },
      {
        href: "/lab/huffman",
        why: "JPEG pairs a cosine transform with Huffman coding",
      },
    ],
  },
  {
    href: "/lab/matrix",
    title: "2×2 matrices",
    blurb:
      "Move the two basis vectors to deform the plane and track the determinant, eigenvectors, and singular values.",
    field: "math.RA",
    spec: "Av = λv · det A = λ₁λ₂ = ±σ₁σ₂",
    glyph: "matrix",
    year: 1858,
    related: [
      {
        href: "/lab/fourier",
        why: "the discrete Fourier transform is a change of basis",
      },
      {
        href: "/lab/pendulum",
        why: "small oscillations split into independent eigenmodes",
      },
    ],
    challenge:
      "drag the basis vectors into a reflection with det = −1 and perpendicular eigenvectors",
  },
  {
    href: "/lab/primes",
    title: "Primes",
    blurb:
      "Run the sieve of Eratosthenes up to 300, then plot primes on an Ulam spiral to expose prime-rich diagonals.",
    field: "math.NT",
    spec: "sieve O(n log log n) · π(n) ~ n / ln n",
    glyph: "primes",
    year: -240,
    related: [
      {
        href: "/lab/montecarlo",
        why: "primes behave statistically like random numbers despite being fixed",
      },
      {
        href: "/lab/float",
        why: "above 2⁵³ an IEEE 754 double can no longer separate consecutive integers",
      },
    ],
    challenge: "find the first composite number on Euler's k² + k + 41",
  },
  {
    href: "/lab/zeta",
    title: "Riemann zeta",
    blurb:
      "Trace ζ(s) along the critical line through its zeros, then rebuild the prime staircase from those zeros.",
    field: "math.NT",
    spec: "ζ(s) = Σ n⁻ˢ = Π (1 − p⁻ˢ)⁻¹ · zeros on Re s = ½?",
    glyph: "zeta",
    year: 1859,
    related: [
      {
        href: "/lab/primes",
        why: "the non-trivial zeros govern how π(n) departs from n / ln n",
      },
      {
        href: "/lab/fourier",
        why: "each zero adds an oscillating wave to the prime staircase",
      },
    ],
    challenge: "land on a zero of ζ(½ + it)",
  },
  {
    href: "/lab/montecarlo",
    title: "Monte Carlo π",
    blurb:
      "Estimate π with random darts and Buffon's needles while tracking how the error shrinks as 1/√n.",
    field: "stat.CO",
    spec: "error ≈ σ/√n · 100× the work for 10× the accuracy",
    glyph: "montecarlo",
    year: 1777,
    related: [
      {
        href: "/lab/ising",
        why: "Metropolis sampling extends Monte Carlo to weighted states",
      },
      {
        href: "/lab/automata",
        why: "Rule 30 was used as a pseudorandom number source",
      },
    ],
    challenge: "bring π̂ within 0.0001 of π",
  },
  {
    href: "/lab/lorenz",
    title: "Lorenz attractor",
    blurb:
      "Three deterministic equations whose twin trajectories start a millionth apart and split onto opposite wings.",
    field: "nlin.CD",
    spec: "λ₁ ≈ 0.906 · gaps grow like e^(λ₁t) · dim ≈ 2.06",
    glyph: "lorenz",
    year: 1963,
    related: [
      {
        href: "/lab/pendulum",
        why: "shows the same exponential divergence in a mechanical system",
      },
      {
        href: "/lab/newton",
        why: "basins of attraction in a discrete complex map",
      },
    ],
    challenge: "find the onset of chaos with ρ between 24.7 and 24.8",
  },
  {
    href: "/lab/pendulum",
    title: "Double pendulum",
    blurb:
      "Compare Euler, RK4, and the implicit midpoint rule on a chaotic double pendulum as numerical energy drifts.",
    field: "nlin.CD",
    spec: "H = T + U conserved · Euler O(h), RK4 O(h⁴), midpoint symplectic",
    glyph: "pendulum",
    year: 1992,
    related: [
      {
        href: "/lab/lorenz",
        why: "measures exponential divergence of twin paths the same way",
      },
      {
        href: "/lab/float",
        why: "floating-point rounding creates the initial perturbation",
      },
    ],
    challenge:
      "drag a starting pose where twin pendulums stay within 0.01 rad for 30 s",
  },
  {
    href: "/lab/ising",
    title: "Ising model",
    blurb:
      "Simulate 16,384 lattice spins across temperature and watch magnetic domains break up at the critical point.",
    field: "cond-mat.stat-mech",
    spec: "T꜀ = 2 / ln(1 + √2) ≈ 2.269 · Metropolis flips with probability e^(−ΔE/T)",
    glyph: "ising",
    year: 1944,
    related: [
      {
        href: "/lab/montecarlo",
        why: "samples thermal equilibrium with Monte Carlo updates",
      },
      {
        href: "/lab/life",
        why: "another two-dimensional grid driven by local neighbour rules",
      },
    ],
    challenge: "cool a random grid into order until |m| exceeds 0.95",
  },
  {
    href: "/lab/life",
    title: "Game of Life",
    blurb:
      "Three local rules on a square grid that support gliders, logic gates, and universal computation.",
    field: "nlin.CG",
    spec: "B3/S23 · Turing complete",
    glyph: "life",
    year: 1970,
    related: [
      {
        href: "/lab/automata",
        why: "the one-dimensional analogue with 256 possible rules",
      },
      {
        href: "/lab/ising",
        why: "a grid with local neighbour interactions, updated randomly instead of deterministically",
      },
    ],
  },
  {
    href: "/lab/automata",
    title: "Elementary automata",
    blurb:
      "Inspect all 256 one-dimensional cellular automata, including chaotic Rule 30, additive Rule 90, and universal Rule 110.",
    field: "nlin.CG",
    spec: "2⁸ = 256 rules · Rule 110 is universal",
    glyph: "automata",
    year: 1983,
    related: [
      { href: "/lab/life", why: "the two-dimensional cellular automaton" },
      {
        href: "/lab/regex",
        why: "finite-state automata, which recognise languages instead of evolving grids",
      },
    ],
    challenge:
      "find another rule that draws the Sierpiński triangle from one cell",
  },
  {
    href: "/lab/paths",
    title: "Pathfinding",
    blurb:
      "Place walls and high-cost tiles, then compare BFS, Dijkstra, and A* on the same grid.",
    field: "cs.DS",
    spec: "Dijkstra O((V + E) log V) · A* exact when h ≤ h*",
    glyph: "paths",
    year: 1959,
    related: [
      { href: "/lab/maze", why: "carve a spanning-tree maze and open it here" },
      {
        href: "/lab/huffman",
        why: "another greedy algorithm driven by a priority queue",
      },
    ],
  },
  {
    href: "/lab/maze",
    title: "Maze generation",
    blurb:
      "Compare four spanning-tree algorithms carving the same grid into mazes with distinct corridor lengths and dead-end counts.",
    field: "cs.DS",
    spec: "perfect maze = spanning tree · E = V − 1",
    glyph: "maze",
    year: 1956,
    related: [
      {
        href: "/lab/paths",
        why: "solve the generated maze with BFS, Dijkstra, or A*",
      },
      {
        href: "/lab/montecarlo",
        why: "Wilson's algorithm uses random walks to sample spanning trees uniformly",
      },
    ],
    challenge: "walk a maze from start to goal with the arrow keys",
  },
  {
    href: "/lab/float",
    title: "Floating point",
    blurb:
      "Inspect the 64 bits of an IEEE 754 double and see why 0.1 + 0.2 misses 0.3 by one bit.",
    field: "cs.NA",
    spec: "1 + 11 + 52 bits · ε = 2⁻⁵² ≈ 2.2 × 10⁻¹⁶",
    glyph: "float",
    year: 1985,
    related: [
      {
        href: "/lab/mandelbrot",
        why: "shows where 64-bit floating-point precision runs out",
      },
      {
        href: "/lab/pendulum",
        why: "shows how small numerical errors accumulate over time",
      },
    ],
    challenge: "find a finite number x where x + 1 === x",
  },
  {
    href: "/lab/huffman",
    title: "Huffman coding",
    blurb:
      "Build an optimal prefix tree from any text and compare its bit rate against Shannon's entropy bound.",
    field: "cs.IT",
    spec: "H ≤ L̄ < H + 1 · H = −Σ p log₂ p",
    glyph: "huffman",
    year: 1952,
    related: [
      {
        href: "/lab/fourier",
        why: "JPEG transforms blocks first and compresses the output with Huffman coding",
      },
      {
        href: "/lab/regex",
        why: "a prefix code can be decoded by a small finite automaton",
      },
    ],
    challenge: "enter text with at least two symbols where L̄ equals H exactly",
  },
  {
    href: "/lab/regex",
    title: "Regex to automata",
    blurb:
      "Compile a regular expression into an NFA and a DFA, then trace an input string through both state machines.",
    field: "cs.FL",
    spec: "m-state NFA → DFA with ≤ 2ᵐ states",
    glyph: "regex",
    year: 1968,
    related: [
      {
        href: "/lab/automata",
        why: "cellular automata, the other family of state machines",
      },
      {
        href: "/lab/life",
        why: "a model of full computation beyond regular languages",
      },
    ],
    challenge:
      "find a pattern and input where backtracking takes at least 100× the NFA's work",
  },
] as const;

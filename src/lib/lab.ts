/** Interactive notes under /lab. */
export const labPages = [
  {
    href: "/lab/mandelbrot",
    title: "Mandelbrot set",
    blurb: "Iterate z ↦ z² + c and zoom into an edge that never ends.",
    field: "math",
    glyph: "mandelbrot",
    learn: "complex orbits and why the boundary has dimension 2",
  },
  {
    href: "/lab/fourier",
    title: "Fourier epicycles",
    blurb:
      "Draw a shape to rebuild it from spinning circles, then remove circles until it breaks.",
    field: "math",
    glyph: "fourier",
    learn: "Fourier series, the DFT, the Gibbs overshoot, and JPEG compression",
  },
  {
    href: "/lab/lorenz",
    title: "Lorenz attractor",
    blurb:
      "Three equations whose twin paths agree at first, then split onto opposite wings.",
    field: "physics",
    glyph: "lorenz",
    learn:
      "sensitive dependence and why weather forecasts stop around ten days",
  },
  {
    href: "/lab/life",
    title: "Game of Life",
    blurb: "Three rules on a grid that are Turing complete.",
    field: "cs",
    glyph: "life",
    learn: "B3/S23, gliders, methuselahs, and Turing completeness",
  },
  {
    href: "/lab/paths",
    title: "Pathfinding",
    blurb:
      "Draw walls and mud, then compare BFS, Dijkstra, and A* on the same grid.",
    field: "cs",
    glyph: "paths",
    learn: "BFS, Dijkstra, and admissible heuristics in A*",
  },
  {
    href: "/lab/float",
    title: "Floating point",
    blurb:
      "Sixty-four bits of scientific notation, and why 0.1 + 0.2 misses 0.3 by one bit.",
    field: "cs",
    glyph: "float",
    learn: "IEEE 754 doubles, ULPs, MAX_SAFE_INTEGER, and NaN",
  },
] as const;

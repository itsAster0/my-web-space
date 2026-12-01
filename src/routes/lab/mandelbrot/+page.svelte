<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import Mandelbrot from "$lib/lab/Mandelbrot.svelte";

  const refs = [
    {
      label: "Mandelbrot set, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Mandelbrot_set",
    },
    {
      label:
        "B. Mandelbrot, “Fractal aspects of the iteration of z ↦ λz(1 − z) for complex λ and z”, Annals of the New York Academy of Sciences, 1980",
      href: "https://doi.org/10.1111/j.1749-6632.1980.tb29690.x",
    },
    {
      label:
        "M. Shishikura, “The Hausdorff dimension of the boundary of the Mandelbrot set and Julia sets”, Annals of Mathematics, 1998 (arXiv preprint)",
      href: "https://arxiv.org/abs/math/9201282",
    },
  ];
</script>

<LabPage
  title="Mandelbrot set"
  lede="Take a number, square it, add a constant, and repeat. The points whose values stay bounded form the Mandelbrot set. Move the cursor over the picture to trace an orbit."
  {refs}
>
  {#snippet demo()}<Mandelbrot />{/snippet}

  <h2>1. One rule, repeated</h2>
  <p>
    Pick a point <code>c</code> on the plane. Start at <code>z₀ = 0</code> and
    repeat <code>z ↦ z² + c</code>. That gives <code>z₁ = c</code>,
    <code>z₂ = c² + c</code>, and so on. The white line on the picture traces
    this sequence, called the orbit of <code>c</code>, starting at the green
    dot.
  </p>
  <p>
    Points on the plane are complex numbers. Squaring one doubles its angle from
    the origin and squares its distance from it. Adding <code>c</code> then shifts
    the point.
  </p>

  <h2>2. Staying or escaping</h2>
  <p>
    Press <code>c = −1</code>. The orbit repeats 0, −1, 0, −1 forever. It stays
    bounded, so −1 is in the set. Press <code>c = 1</code>, and the orbit grows
    through 0, 1, 2, 5, 26 toward infinity, so 1 is not. Every point does one or
    the other. The Mandelbrot set is the collection of all points that stay
    bounded.
  </p>
  <p>
    The dashed circle has radius 2. Once an orbit leaves that circle, it never
    returns, so the program stops counting. That gives each pixel a finite test.
  </p>

  <h2>3. Colour by speed</h2>
  <p>
    Black pixels stayed inside the circle. Every other pixel gets its colour
    from how many steps its orbit took to escape. Try <code>c = 0.3</code>. Its
    orbit lingers near the start before leaving the circle. Points near the edge
    take many steps to escape, which creates the narrow colour bands along the
    boundary.
  </p>

  <h2>4. The edge never ends</h2>
  <p>
    Click to zoom into the boundary, and new spirals and tiny copies of the set
    keep appearing. Shishikura proved in 1998 that this boundary has Hausdorff
    dimension 2, the same dimension as a flat area.
  </p>
  <p>
    Deeper zooms need more steps to tell inside from outside, so the iteration
    count grows as you zoom. Past about ×10¹³ a 64-bit float runs out of
    precision and the picture breaks into blocks. Deep-zoom renderers switch to
    arbitrary-precision arithmetic there.
  </p>
</LabPage>

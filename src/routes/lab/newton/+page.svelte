<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import NewtonDemo from "$lib/lab/NewtonDemo.svelte";

  const refs = [
    {
      label:
        "A. Cayley, “The Newton–Fourier imaginary problem”, American Journal of Mathematics, 1879",
      href: "https://doi.org/10.2307/2369240",
    },
    {
      label:
        "J. Hubbard, D. Schleicher, S. Sutherland, “How to find all roots of complex polynomials by Newton's method”, Inventiones Mathematicae, 2001",
      href: "https://doi.org/10.1007/s002220100149",
    },
    {
      label: "Newton fractal, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Newton_fractal",
    },
  ];
</script>

<LabPage
  title="Newton fractal"
  lede="Newton's method locates roots by stepping along tangent lines. Applying it across the complex plane partitions the plane into basins of attraction separated by fractal borders."
  {refs}
>
  {#snippet demo()}<NewtonDemo />{/snippet}

  <h2>1. Following the tangent</h2>
  <p>
    To solve <code>p(z) = 0</code>, start from an initial guess, follow the
    tangent line at that point to where it crosses zero, and repeat:
  </p>
  <div class="eq">
    <math display="block">
      <msub><mi>z</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo
        >=</mo
      >
      <msub><mi>z</mi><mi>n</mi></msub><mo>−</mo>
      <mfrac
        ><mrow
          ><mi>p</mi><mo>(</mo><msub><mi>z</mi><mi>n</mi></msub><mo>)</mo></mrow
        ><mrow
          ><msup><mi>p</mi><mo>′</mo></msup><mo>(</mo><msub
            ><mi>z</mi><mi>n</mi></msub
          ><mo>)</mo></mrow
        ></mfrac
      >
    </math>
  </div>
  <p>
    Near a simple root, convergence is quadratic. The number of accurate digits
    roughly doubles on each step, which makes Newton's method standard in
    root-finding and hardware square-root routines.
  </p>

  <h2>2. Basins of attraction</h2>
  <p>
    A degree-<i>n</i> polynomial has <i>n</i> complex roots counting
    multiplicity. Every starting value <code>z₀</code> that converges to a given root
    belongs to its basin of attraction. Starts near a root settle in a few iterations,
    while starts near a basin boundary bounce across the plane before landing.
  </p>
  <p>
    In 1879, Arthur Cayley solved the two-root case and proved that the plane
    splits cleanly down the perpendicular bisector between the roots. He called
    the three-root case "difficult" and left it open.
  </p>

  <h2>3. The Wada property</h2>
  <p>
    For <code>z³ − 1</code>, the three basins meet along a fractal border built
    from smaller copies of itself. Wherever two basins touch, the third basin
    appears between them at every scale. Every boundary point of one basin is a
    boundary point of all three. Topologists call this the Wada property.
  </p>

  <h2>4. Orbits that never converge</h2>
  <p>
    Newton's method is not guaranteed to reach a root. For
    <code>z³ − 2z + 2</code>, starting at 0 jumps to 1 and then returns to 0
    forever. Points in an open neighbourhood around 0 fall into the same
    attracting 2-cycle, so whole regions of the plane never reach any root.
  </p>

  <h2>5. Finding every root</h2>
  <p>
    Shifting a polynomial's roots changes its coefficients and reshapes every
    basin at once, sometimes introducing new attracting cycles. Even with those
    traps, John Hubbard, Dierk Schleicher, and Scott Sutherland proved in 2001
    how to construct a finite set of starting points that is guaranteed to find
    every root of any normalised polynomial of degree <i>n</i>.
  </p>
</LabPage>

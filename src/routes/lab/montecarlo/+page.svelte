<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import MonteCarloDemo from "$lib/lab/MonteCarloDemo.svelte";

  const refs = [
    {
      label:
        "N. Metropolis, S. Ulam, “The Monte Carlo Method”, Journal of the American Statistical Association, 1949",
      href: "https://doi.org/10.1080/01621459.1949.10483310",
    },
    {
      label: "Buffon's needle problem, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Buffon%27s_needle_problem",
    },
    {
      label: "Monte Carlo method, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Monte_Carlo_method",
    },
  ];
</script>

<LabPage
  title="Monte Carlo π"
  lede="Throw random darts at a unit square and count how many fall inside a quarter circle. The hit rate approaches π/4, and each extra digit of accuracy costs a hundred times as many throws."
  {refs}
>
  {#snippet demo()}<MonteCarloDemo />{/snippet}

  <h2>1. Estimating area with darts</h2>
  <p>
    Draw a uniform random point in the unit square. It lands inside the quarter
    circle <code>x² + y² ≤ 1</code> with probability π/4, the quarter circle's
    area. After <i>n</i> independent darts and <i>h</i> hits, an estimate of π follows
    directly:
  </p>
  <div class="eq">
    <math display="block">
      <mover><mi>π</mi><mo>^</mo></mover><mo>=</mo><mfrac
        ><mrow><mn>4</mn><mi>h</mi></mrow><mi>n</mi></mfrac
      >
    </math>
  </div>

  <h2>2. Error shrinks as 1/√n</h2>
  <p>
    Each dart is an independent Bernoulli trial with hit probability
    <code>p = π/4</code>. By the central limit theorem, the estimate after
    <i>n</i> throws is approximately normal around π with standard deviation
  </p>
  <div class="eq">
    <math display="block">
      <mfrac><mi>σ</mi><msqrt><mi>n</mi></msqrt></mfrac><mo>,</mo>
      <mspace width="1em" />
      <mi>σ</mi><mo>=</mo><mn>4</mn><msqrt
        ><mrow
          ><mi>p</mi><mo>(</mo><mn>1</mn><mo>−</mo><mi>p</mi><mo>)</mo></mrow
        ></msqrt
      ><mo>≈</mo><mn>1.64</mn>
    </math>
  </div>
  <p>
    On log-log axes, <code>σ/√n</code> is a straight line with slope −½. Cutting the
    error by a factor of 10 takes 100 times as many samples. Even after a million
    throws, the estimate typically settles to only about three digits of π. Low-discrepancy
    quasi-random sequences such as Halton points fill the square more evenly than
    independent random samples and cut the error faster in low dimensions.
  </p>

  <h2>3. Buffon's needle</h2>
  <p>
    In 1777, Georges-Louis Leclerc, Comte de Buffon, asked how often a needle
    dropped at random onto parallel lines spaced one needle-length apart crosses
    a line. Integrating over the needle's position and angle gives crossing
    probability <code>2/π</code>, which yields a second estimator for π:
  </p>
  <div class="eq">
    <math display="block">
      <mover><mi>π</mi><mo>^</mo></mover><mo>=</mo><mfrac
        ><mrow><mn>2</mn><mi>n</mi></mrow><mi>h</mi></mfrac
      >
    </math>
  </div>
  <p>
    Buffon's estimator has higher variance than darts, with <code>σ ≈ 2.37</code
    >
    instead of 1.64. Because simulating a uniform needle angle in code typically uses
    π directly, a digital simulation checks Buffon's formula rather than computing
    π from scratch.
  </p>

  <h2>4. Why Monte Carlo matters</h2>
  <p>
    Series formulas compute π far faster than random sampling. Monte Carlo
    matters because the 1/√<i>n</i> error rate stays the same in any number of
    dimensions. A regular grid with 10 points per axis needs 10¹⁰ points in 10
    dimensions, whereas Monte Carlo keeps the same 1/√<i>n</i> scaling in 10 dimensions
    as in 2. That property makes random sampling standard for high-dimensional integrals
    in statistical physics, finance, and rendering. Stanisław Ulam and John von Neumann
    named the method after the Monaco casino while simulating neutrons for the Manhattan
    Project.
  </p>
</LabPage>

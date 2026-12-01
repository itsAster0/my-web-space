<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import ZetaDemo from "$lib/lab/ZetaDemo.svelte";

  const refs = [
    {
      label:
        "B. Riemann, “Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse”, Monatsberichte der Berliner Akademie, 1859 (English translation by D. R. Wilkins)",
      href: "https://www.claymath.org/wp-content/uploads/2023/04/Wilkins-translation.pdf",
    },
    {
      label: "Riemann hypothesis, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Riemann_hypothesis",
    },
    {
      label: "Zeros of ζ(s), LMFDB",
      href: "https://www.lmfdb.org/zeros/zeta/",
    },
    {
      label:
        "X. Gourdon, “The 10¹³ first zeros of the Riemann zeta function, and zeros computation at very large height”, 2004",
      href: "http://numbers.computation.free.fr/Constants/Miscellaneous/zetazeros1e13-1e24.pdf",
    },
  ];
</script>

<LabPage
  title="Riemann zeta function"
  lede="A complex function links the distribution of prime numbers to its zeros on one vertical line. Whether every non-trivial zero lies on that line has been open since 1859."
  {refs}
>
  {#snippet demo()}<ZetaDemo />{/snippet}

  <h2>1. A sum and a product</h2>
  <p>
    In 1737, Leonhard Euler studied the sum of 1/<i>n</i><sup><i>s</i></sup>
    over all positive integers and proved that it equals an infinite product over
    the prime numbers. Expanding each geometric series 1/(1 − <i>p</i><sup
      >−<i>s</i></sup
    >) produces all powers of <i>p</i>, and multiplying those series across all
    primes hits every positive integer once by unique prime factorisation:
  </p>
  <div class="eq">
    <math display="block">
      <mi>ζ</mi><mo>(</mo><mi>s</mi><mo>)</mo><mo>=</mo>
      <munderover
        ><mo>∑</mo><mrow><mi>n</mi><mo>=</mo><mn>1</mn></mrow><mi>∞</mi
        ></munderover
      >
      <mfrac><mn>1</mn><msup><mi>n</mi><mi>s</mi></msup></mfrac>
      <mo>=</mo>
      <munder><mo>∏</mo><mi>p</mi></munder>
      <mfrac
        ><mn>1</mn><mrow
          ><mn>1</mn><mo>−</mo><msup
            ><mi>p</mi><mrow><mo>−</mo><mi>s</mi></mrow></msup
          ></mrow
        ></mfrac
      >
    </math>
  </div>
  <p>
    The series converges only when the real part of <i>s</i> is greater than 1.
    At <i>s</i> = 1 it becomes the harmonic series and diverges. At <i>s</i> = 2 it
    sums to π²/6, which Euler proved in solving the Basel problem.
  </p>

  <h2>2. Analytic continuation</h2>
  <p>
    In his 1859 paper, Bernhard Riemann treated <i>s</i> as a complex number and
    extended ζ analytically to the entire complex plane except for a simple pole
    at <i>s</i> = 1. That continuation assigns finite values where the original sum
    diverges, such as ζ(0) = −½ and ζ(−1) = −1/12. Numerically, Euler-Maclaurin summation
    evaluates ζ by summing a few dozen terms directly and correcting the remainder
    with Bernoulli numbers.
  </p>
  <p>
    The function vanishes at every negative even integer, −2, −4, −6, and so on.
    Those are the trivial zeros. All remaining zeros lie inside the critical
    strip 0 &lt; Re <i>s</i> &lt; 1. Riemann conjectured that every one of them
    sits on the critical line Re <i>s</i> = ½, a claim now called the Riemann hypothesis.
  </p>

  <h2>3. Zeros on the critical line</h2>
  <p>
    Along the critical line, ζ(½ + <i>it</i>) winds through the complex plane
    and passes through the origin repeatedly, first at <i>t</i> ≈ 14.1347.
    Rotating ζ by the Riemann-Siegel theta function turns it into a real-valued
    function of <i>t</i> with the same magnitude:
  </p>
  <div class="eq">
    <math display="block">
      <mi>Z</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo>
      <msup
        ><mi>e</mi><mrow
          ><mi>i</mi><mi>θ</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow
        ></msup
      >
      <mi>ζ</mi><mo>(</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>+</mo><mi>i</mi
      ><mi>t</mi><mo>)</mo>
    </math>
  </div>
  <p>
    Whenever a continuous real function changes sign, it must cross zero, so
    sign changes of <i>Z</i>(<i>t</i>) locate zeros on the critical line
    directly. There are 29 such zeros below <i>t</i> = 100. In 2004, Xavier Gourdon
    verified the first 10¹³ non-trivial zeros and found all of them on the line.
  </p>

  <h2>4. Rebuilding the primes</h2>
  <p>
    Chebyshev's function ψ(<i>x</i>) adds ln <i>p</i> for every prime power
    <i>p</i><sup><i>k</i></sup> ≤ <i>x</i>, so its graph is a staircase that
    jumps at primes and their powers. Riemann's explicit formula writes that
    staircase as a smooth linear trend minus a sum of waves, one for each
    non-trivial zero ρ:
  </p>
  <div class="eq">
    <math display="block">
      <mi>ψ</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>x</mi><mo>−</mo>
      <munder><mo>∑</mo><mi>ρ</mi></munder>
      <mfrac><msup><mi>x</mi><mi>ρ</mi></msup><mi>ρ</mi></mfrac>
      <mo>−</mo><mi>ln</mi><mn>2</mn><mi>π</mi><mo>−</mo>
      <mfrac><mn>1</mn><mn>2</mn></mfrac><mi>ln</mi><mo>(</mo><mn>1</mn><mo
        >−</mo
      ><msup><mi>x</mi><mrow><mo>−</mo><mn>2</mn></mrow></msup><mo>)</mo>
    </math>
  </div>
  <p>
    A conjugate pair of zeros at ½ ± <i>iγ</i> contributes an oscillation of
    frequency γ in ln <i>x</i> whose amplitude scales as √<i>x</i>. Without the
    zero terms, the formula gives a straight line. Including more zeros sharpens
    the jumps at the primes. If every non-trivial zero has real part ½, the
    error in the <a href="/lab/primes">prime number theorem</a> grows no faster
    than √<i>x</i> times a logarithmic factor.
  </p>
</LabPage>

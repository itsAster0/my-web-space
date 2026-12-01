<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import PrimesDemo from "$lib/lab/PrimesDemo.svelte";

  const refs = [
    {
      label:
        "M. L. Stein, S. M. Ulam, M. B. Wells, “A Visual Display of Some Properties of the Distribution of Primes”, American Mathematical Monthly, 1964",
      href: "https://doi.org/10.2307/2311781",
    },
    {
      label: "Prime number theorem, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Prime_number_theorem",
    },
    {
      label: "Sieve of Eratosthenes, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Sieve_of_Eratosthenes",
    },
  ];
</script>

<LabPage
  title="Primes"
  lede="An algorithm over two thousand years old finds every prime up to a bound, and a 1963 spiral exposes primes clustering along diagonal lines."
  {refs}
>
  {#snippet demo()}<PrimesDemo />{/snippet}

  <h2>1. The sieve of Eratosthenes</h2>
  <p>
    Write down the integers from 2 to <i>n</i>. Take the smallest unmarked
    number, which must be prime, cross off all of its multiples, and repeat.
  </p>
  <p>
    Two shortcuts cut the work. Each prime <i>p</i> starts crossing off at
    <code>p²</code>, because every smaller multiple of <i>p</i> already has a
    smaller prime factor and was crossed off earlier. The sieve also stops once
    <code>p² &gt; n</code>, because every remaining unmarked number must be
    prime. Up to 300, the last prime that crosses off any composite is 17.
  </p>

  <h2>2. Running time</h2>
  <p>
    Each prime <i>p</i> crosses off roughly <i>n</i>/<i>p</i> numbers, so the
    total work is <i>n</i> times the sum of 1/<i>p</i> over primes up to
    <i>n</i>. Mertens proved that this sum grows like <code>ln ln n</code>, so
    the running time stays close to linear:
  </p>
  <div class="eq">
    <math display="block">
      <munder><mo>∑</mo><mrow><mi>p</mi><mo>≤</mo><mi>n</mi></mrow></munder>
      <mfrac><mi>n</mi><mi>p</mi></mfrac><mo>=</mo>
      <mi>O</mi><mo>(</mo><mi>n</mi><mi>log</mi><mi>log</mi><mi>n</mi><mo>)</mo>
    </math>
  </div>

  <h2>3. Prime density</h2>
  <p>
    The prime-counting function <code>π(n)</code> counts the primes up to
    <i>n</i>. In 1896, Jacques Hadamard and Charles Jean de la Vallée Poussin
    proved the prime number theorem:
  </p>
  <div class="eq">
    <math display="block">
      <mi>π</mi><mo>(</mo><mi>n</mi><mo>)</mo><mo>∼</mo><mfrac
        ><mi>n</mi><mrow><mi>ln</mi><mi>n</mi></mrow></mfrac
      >
    </math>
  </div>
  <p>
    The ratio <code>π(n) / (n / ln n)</code> approaches 1 as <i>n</i> grows,
    though it converges slowly. At <i>n</i> = 300 the ratio sits near 1.18, and
    at <i>n</i> = 40,401 it is still near 1.11. Around a large integer <i>n</i>,
    about one number in <code>ln n</code> is prime.
  </p>

  <h2>4. The Ulam spiral</h2>
  <p>
    In 1963, Stanisław Ulam was sitting through a dull talk and started writing
    integers in a square spiral, circling the primes. Placing 1 at the centre, 2
    to its right, and winding outward to 201² = 40,401 arranges consecutive
    integers so that primes line up along diagonals.
  </p>
  <p>
    Each diagonal follows a quadratic formula of the form
    <code>4k² + bk + c</code>. Some quadratics hit far more primes than others.
    Euler's <code>k² + k + 41</code> is prime for every integer <i>k</i> from 0
    to 39 before reaching 41² = 1,681 at <i>k</i> = 40. Why some quadratics produce
    so many primes remains unproved. Hardy and Littlewood's Conjecture F predicts
    their prime densities, but no proof is known.
  </p>
</LabPage>

<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import IsingDemo from "$lib/lab/IsingDemo.svelte";

  const refs = [
    {
      label:
        "L. Onsager, “Crystal statistics. I. A two-dimensional model with an order-disorder transition”, Physical Review, 1944",
      href: "https://doi.org/10.1103/PhysRev.65.117",
    },
    {
      label:
        "C. N. Yang, “The spontaneous magnetization of a two-dimensional Ising model”, Physical Review, 1952",
      href: "https://doi.org/10.1103/PhysRev.85.808",
    },
    {
      label:
        "N. Metropolis, A. Rosenbluth, M. Rosenbluth, A. Teller, E. Teller, “Equation of State Calculations by Fast Computing Machines”, Journal of Chemical Physics, 1953",
      href: "https://doi.org/10.1063/1.1699114",
    },
    {
      label: "Ising model, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Ising_model",
    },
  ];
</script>

<LabPage
  title="Ising model"
  lede="Each site on a square lattice holds a spin pointing up or down. Matching neighbours lower the energy, while thermal noise flips spins at random. At one critical temperature, global order breaks into fluctuations at every scale."
  {refs}
>
  {#snippet demo()}<IsingDemo />{/snippet}

  <h2>1. The lattice model</h2>
  <p>
    On a two-dimensional square lattice with wrapping edges, each site carries a
    spin <code>s = ±1</code>. Neighbouring spins lower the total energy when
    they align:
  </p>
  <div class="eq">
    <math display="block">
      <mi>E</mi><mo>=</mo><mo>−</mo>
      <munder
        ><mo>∑</mo><mrow
          ><mo>⟨</mo><mi>i</mi><mo>,</mo><mi>j</mi><mo>⟩</mo></mrow
        ></munder
      >
      <msub><mi>s</mi><mi>i</mi></msub><msub><mi>s</mi><mi>j</mi></msub>
    </math>
  </div>
  <p>
    The sum covers every pair of adjacent sites. At zero temperature, every spin
    points the same way to minimise energy. At high temperature, thermal
    fluctuations flip spins at random and no global alignment holds.
  </p>

  <h2>2. Metropolis sampling</h2>
  <p>
    Pick a random spin and compute the energy change <code>ΔE</code> from
    flipping it. If the flip lowers the energy, accept it. If it raises the
    energy, accept it with probability <code>e^(−ΔE/T)</code>. Metropolis,
    Rosenbluth, Rosenbluth, Teller, and Teller published this rule in 1953 to
    sample states from the Boltzmann distribution. One Monte Carlo sweep tries
    one flip per site on average, or 16,384 attempts on a 128 × 128 grid.
  </p>

  <h2>3. A sharp phase transition</h2>
  <p>
    In 1944, Lars Onsager solved the two-dimensional Ising model in closed form.
    Below a critical temperature <code>T꜀</code>, one spin orientation dominates
    the lattice. Above <code>T꜀</code>, the spontaneous average spin vanishes:
  </p>
  <div class="eq">
    <math display="block">
      <msub><mi>T</mi><mi>c</mi></msub><mo>=</mo>
      <mfrac
        ><mn>2</mn><mrow
          ><mi>ln</mi><mo>(</mo><mn>1</mn><mo>+</mo><msqrt><mn>2</mn></msqrt><mo
            >)</mo
          ></mrow
        ></mfrac
      >
      <mo>≈</mo><mn>2.269</mn>
    </math>
  </div>
  <p>
    The magnetisation <code>m</code> is the average spin across the lattice. C.
    N. Yang derived its exact spontaneous value below <code>T꜀</code> in 1952:
  </p>
  <div class="eq">
    <math display="block">
      <mo>|</mo><mi>m</mi><mo>|</mo><mo>=</mo>
      <msup
        ><mrow
          ><mo>(</mo><mn>1</mn><mo>−</mo><msup
            ><mi>sinh</mi><mrow><mo>−</mo><mn>4</mn></mrow></msup
          ><mo>(</mo><mn>2</mn><mo>/</mo><mi>T</mi><mo>)</mo><mo>)</mo></mrow
        ><mrow><mn>1</mn><mo>/</mo><mn>8</mn></mrow></msup
      >
    </math>
  </div>

  <h2>4. Three temperature regimes</h2>
  <p>
    Below the transition, at <code>T = 1.5</code>, domains of aligned spins grow
    and merge until <code>|m|</code> climbs toward Onsager's curve, though
    stripes that wrap around a periodic lattice can linger for a long time.
    Above the transition, at <code>T = 3.5</code>, spins stay mixed and
    <code>|m|</code> hovers near 0. Right at <code>T꜀</code>, clusters appear at
    every length scale from single sites up to the full lattice, with no single
    typical cluster size.
  </p>

  <h2>5. Finite grids and critical slowing down</h2>
  <p>
    Onsager's formula holds for an infinite lattice. On a finite 128 × 128 grid,
    the drop in magnetisation rounds off instead of turning sharp, and near
    <code>T꜀</code> the average spin fluctuates heavily from sweep to sweep.
    Single-spin Metropolis updates also need many sweeps to flip large
    correlated domains near <code>T꜀</code>, an effect called critical slowing
    down. Cluster algorithms such as Wolff's flip entire groups of aligned spins
    at once to sample the critical point without stalling.
  </p>
</LabPage>

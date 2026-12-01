<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import AutomataDemo from "$lib/lab/AutomataDemo.svelte";

  const refs = [
    {
      label:
        "S. Wolfram, “Statistical mechanics of cellular automata”, Reviews of Modern Physics, 1983",
      href: "https://doi.org/10.1103/RevModPhys.55.601",
    },
    {
      label:
        "M. Cook, “Universality in Elementary Cellular Automata”, Complex Systems, 2004",
      href: "https://www.complex-systems.com/abstracts/v15_i01_a01/",
    },
    {
      label: "Elementary cellular automaton, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Elementary_cellular_automaton",
    },
    {
      label: "Rule 30, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Rule_30",
    },
  ];
</script>

<LabPage
  title="Elementary automata"
  lede="A row of binary cells updates from itself and its two neighbours. There are 256 rules of this kind, and Rule 110 can compute anything a Turing machine can."
  {refs}
>
  {#snippet demo()}<AutomataDemo />{/snippet}

  <h2>1. Eight cases</h2>
  <p>
    Every cell holds 0 or 1. To compute the next row, each cell inspects its
    left neighbour, itself, and its right neighbour in the current row. Three
    bits yield eight neighbourhoods, from <code>111</code> down to
    <code>000</code>, and a rule assigns one output bit to each neighbourhood.
  </p>

  <h2>2. A rule is a number</h2>
  <p>
    Reading the eight outputs in order from <code>111</code> to <code>000</code>
    produces an 8-bit binary integer. Stephen Wolfram named each automaton after that
    integer, so Rule 30 corresponds to <code>00011110</code>. Eight bits give 2⁸
    = 256 elementary cellular automata in total.
  </p>
  <div class="eq">
    <math display="block">
      <msub><mi>x</mi><mi>i</mi></msub><mo>(</mo><mi>t</mi><mo>+</mo><mn>1</mn
      ><mo>)</mo>
      <mo>=</mo>
      <mtext>bit </mtext><mi>k</mi><mtext> of the rule,</mtext>
      <mspace width="0.5em" />
      <mi>k</mi><mo>=</mo><mn>4</mn><msub
        ><mi>x</mi><mrow><mi>i</mi><mo>−</mo><mn>1</mn></mrow></msub
      >
      <mo>+</mo><mn>2</mn><msub><mi>x</mi><mi>i</mi></msub><mo>+</mo><msub
        ><mi>x</mi><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></msub
      >
    </math>
  </div>

  <h2>3. Four classes of behaviour</h2>
  <p>
    Wolfram sorted the 256 rules into four classes. Class 1 evolves to a uniform
    row. Class 2 settles into stripes or short cycles, such as Rule 184, which
    models cars moving right on a single-lane road. Class 3 produces aperiodic,
    random-looking patterns. Class 4 sits between periodic order and chaos. It
    builds localised structures that travel across the grid and collide.
  </p>

  <h2>4. Rule 30 and pseudorandomness</h2>
  <p>
    Starting from a single live cell, Rule 30 stays regular along its left edge
    while its right side breaks into irregular triangles. Its centre column
    passes standard statistical tests for randomness, and Mathematica used that
    sequence as a pseudorandom number generator for years. Even so, the rule is
    deterministic, and the same starting row always yields the same pattern.
  </p>

  <h2>5. Rule 90 is Pascal's triangle</h2>
  <p>
    Rule 90 sets each cell to the XOR of its left and right neighbours. From a
    single live cell it generates Pascal's triangle modulo 2, which forms a
    Sierpiński triangle. Because XOR is addition modulo 2, running two initial
    rows separately and combining the outputs with XOR matches running their
    combined row from the start. Rules with this linearity property are
    additive.
  </p>

  <h2>6. Rule 110 is Turing complete</h2>
  <p>
    From a random initial row, Rule 110 produces triangles and diagonal stripes
    that travel across a repeating background and collide. In 2004, Matthew Cook
    proved that those collisions can simulate a cyclic tag system, so Rule 110
    is Turing complete. Eight bits of lookup table suffice for universal
    computation, just as three neighbour counts do in the
    <a href="/lab/life">Game of Life</a>.
  </p>
</LabPage>

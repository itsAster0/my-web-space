<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import LorenzDemo from "$lib/lab/LorenzDemo.svelte";

  const refs = [
    {
      label:
        "E. N. Lorenz, “Deterministic Nonperiodic Flow”, Journal of the Atmospheric Sciences, 1963",
      href: "https://doi.org/10.1175/1520-0469(1963)020%3C0130:DNF%3E2.0.CO;2",
    },
    {
      label: "S. Strogatz, Nonlinear Dynamics and Chaos, 2nd ed., 2018",
      href: "https://doi.org/10.1201/9780429492563",
    },
    {
      label: "Lorenz system, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Lorenz_system",
    },
    {
      label: "Butterfly effect, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Butterfly_effect",
    },
  ];
</script>

<LabPage
  title="Lorenz attractor"
  lede="Three equations with no randomness, yet no way to predict their long-term path. Two runs start one millionth apart. Watch how long they stay together."
  {refs}
>
  {#snippet demo()}<LorenzDemo />{/snippet}

  <h2>1. Three equations</h2>
  <p>
    In 1963, meteorologist Edward Lorenz reduced a model of convection, warm air
    rising and cool air sinking, to three variables that change over time:
  </p>
  <div class="eq">
    <math display="block"
      ><mfrac
        ><mrow><mi>d</mi><mi>x</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow
        ></mfrac
      ><mo>=</mo><mi>σ</mi><mo>(</mo><mi>y</mi><mo>−</mo><mi>x</mi><mo>)</mo
      ></math
    >
  </div>
  <div class="eq">
    <math display="block"
      ><mfrac
        ><mrow><mi>d</mi><mi>y</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow
        ></mfrac
      ><mo>=</mo><mi>x</mi><mo>(</mo><mi>ρ</mi><mo>−</mo><mi>z</mi><mo>)</mo><mo
        >−</mo
      ><mi>y</mi></math
    >
  </div>
  <div class="eq">
    <math display="block"
      ><mfrac
        ><mrow><mi>d</mi><mi>z</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow
        ></mfrac
      ><mo>=</mo><mi>x</mi><mi>y</mi><mo>−</mo><mi>β</mi><mi>z</mi></math
    >
  </div>
  <p>
    Here <code>x</code> in (1) is how fast the air turns over, <code>y</code> in
    (2) is the temperature difference, and <code>z</code> in (3) is how far the temperature
    profile is from linear.
  </p>
  <p>
    Nothing in these equations is random. The same starting point always
    produces the same path. The plot shows <code>x</code> against
    <code>z</code>.
  </p>

  <h2>2. Two runs, one millionth apart</h2>
  <p>
    The blue and orange paths start <code>1e-6</code> apart. At first they overlap
    and look like one line, then they split onto opposite wings. The white line under
    the plot graphs the distance between them on a log scale. It climbs in a straight
    line, which means the gap grows exponentially.
  </p>
  <p>
    Switch the start gap to <code>1e-9</code>. The paths agree for longer, but
    not much longer. A thousand times more precision buys only a few more
    seconds. That is sensitive dependence on initial conditions.
  </p>

  <h2>3. Why the weather forecast stops at about ten days</h2>
  <p>
    Lorenz found this by accident. He restarted a run from a printout rounded to
    three decimal places instead of six, and the simulated weather soon diverged
    from the first run. Real weather models face the same limit. No measurement
    is exact, and small errors double every day or two until they grow as large
    as the weather itself. Faster computers extend the window, but not by much.
  </p>
  <p>
    He later titled a talk "Does the flap of a butterfly's wings in Brazil set
    off a tornado in Texas?", and the name stuck.
  </p>

  <h2>4. A shape you can predict</h2>
  <p>
    Press <code>cloud of 300</code>. Three hundred starting points, all within a
    thousandth of each other, spread across the whole butterfly. You cannot
    predict where any single point will land, yet every point stays on the same
    shape. That shape is the attractor. Chaos is not randomness. Single paths
    can't be predicted for long, but the shape they fill is stable.
  </p>

  <h2>5. Turn the heat up</h2>
  <p>
    <code>ρ</code> controls how much heat enters the air. Try the presets. Below 1,
    motion stops and every path falls to rest. At 10, the air rolls into a steady
    loop and settles on one of two points. Near 20, the path wanders for a while before
    settling. Past about 24.74, it never settles. Raising one number past that threshold
    turns the same equations from calm to chaotic.
  </p>
</LabPage>

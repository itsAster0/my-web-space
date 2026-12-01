<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import PendulumDemo from "$lib/lab/PendulumDemo.svelte";

  const refs = [
    {
      label:
        "E. Hairer, C. Lubich, G. Wanner, Geometric Numerical Integration, 2nd ed., Springer, 2006",
      href: "https://doi.org/10.1007/3-540-30666-8",
    },
    {
      label:
        "T. Shinbrot, C. Grebogi, J. Wisdom, J. A. Yorke, “Chaos in a double pendulum”, American Journal of Physics, 1992",
      href: "https://doi.org/10.1119/1.16860",
    },
    {
      label: "Double pendulum, myPhysicsLab",
      href: "https://www.myphysicslab.com/pendulum/double-pendulum-en.html",
    },
    {
      label: "Symplectic integrator, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Symplectic_integrator",
    },
  ];
</script>

<LabPage
  title="Double pendulum"
  lede="Hanging one pendulum from another turns simple harmonic motion into chaos. Simulating it adds a numerical problem, because standard solvers gain or lose energy over time."
  {refs}
>
  {#snippet demo()}<PendulumDemo />{/snippet}

  <h2>1. Energy conservation</h2>
  <p>
    Take two arms of length 1 m and two bobs of mass 1 kg moving without
    friction. Total energy, kinetic plus potential, stays constant:
  </p>
  <div class="eq">
    <math display="block">
      <mi>H</mi><mo>=</mo>
      <msubsup><mi>ω</mi><mn>1</mn><mn>2</mn></msubsup><mo>+</mo>
      <mfrac><mn>1</mn><mn>2</mn></mfrac><msubsup
        ><mi>ω</mi><mn>2</mn><mn>2</mn></msubsup
      ><mo>+</mo>
      <msub><mi>ω</mi><mn>1</mn></msub><msub><mi>ω</mi><mn>2</mn></msub><mi
        >cos</mi
      ><mo>(</mo><msub><mi>θ</mi><mn>1</mn></msub><mo>−</mo><msub
        ><mi>θ</mi><mn>2</mn></msub
      ><mo>)</mo>
      <mo>−</mo><mn>2</mn><mi>g</mi><mi>cos</mi><msub><mi>θ</mi><mn>1</mn></msub
      >
      <mo>−</mo><mi>g</mi><mi>cos</mi><msub><mi>θ</mi><mn>2</mn></msub>
    </math>
  </div>
  <p>
    Any drift in total energy <code>ΔE</code> shows that a numerical trajectory has
    departed from the physical system, even when the swing still looks plausible.
  </p>

  <h2>2. Three integrators</h2>
  <p>
    Numerical integration advances the equations of motion in discrete time
    steps of size <code>dt</code>. Three standard methods behave differently
    over long runs.
  </p>
  <ul>
    <li>
      <strong>Euler.</strong> Forward Euler steps straight along the current
      derivative. Its error per unit time scales as <code>dt</code>, and it
      injects energy on every swing until the arms spin out of control.
    </li>
    <li>
      <strong>RK4.</strong> Fourth-order Runge-Kutta samples the slope four
      times per step. Its error scales as <code>dt⁴</code>, so it stays accurate
      at first, yet its energy still drifts steadily in one direction.
    </li>
    <li>
      <strong>Implicit midpoint.</strong> The implicit midpoint rule advances angles
      and conjugate momenta together. Its per-step error is larger than RK4's, but
      the method is symplectic. It preserves the geometry of Hamiltonian motion, so
      its energy error oscillates inside a fixed bound instead of growing without
      limit.
    </li>
  </ul>
  <p>
    Over 600 simulated seconds at <code>dt = 0.01</code>, RK4 loses about 0.13 J
    and keeps drifting, the midpoint rule stays within about 0.007 J, and
    forward Euler drifts by around 90 J. Larger time steps such as
    <code>dt = 0.02</code> widen that gap further.
  </p>

  <h2>3. Canonical coordinates</h2>
  <p>
    A symplectic integrator keeps its energy bound only in canonical
    coordinates, using angles paired with their conjugate momenta
    <code>p = M(θ)ω</code> rather than raw angular velocities. Applying a
    symplectic update directly to <code>(θ, ω)</code> breaks the Hamiltonian structure
    and can drift by several joules in ten seconds.
  </p>

  <h2>4. Sensitivity to initial conditions</h2>
  <p>
    When released from high angles, two double pendulums starting one millionth
    of a radian apart separate exponentially until their swings look unrelated,
    just like twin trajectories in the
    <a href="/lab/lorenz">Lorenz attractor</a>. At low energy, small swings stay
    close to periodic normal modes and nearby trajectories remain close for much
    longer.
  </p>
</LabPage>

<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import FourierDemo from "$lib/lab/FourierDemo.svelte";

  const refs = [
    {
      label:
        "J. W. Cooley, J. W. Tukey, “An Algorithm for the Machine Calculation of Complex Fourier Series”, Mathematics of Computation, 1965",
      href: "https://doi.org/10.1090/S0025-5718-1965-0178586-1",
    },
    {
      label: "Fourier series, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Fourier_series",
    },
    {
      label: "Discrete Fourier transform, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Discrete_Fourier_transform",
    },
    {
      label: "Gibbs phenomenon, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Gibbs_phenomenon",
    },
  ];
</script>

<LabPage
  title="Fourier epicycles"
  lede="You can rebuild any closed drawing from circles spinning at whole-number speeds. Pick a shape or draw your own, then remove circles until the shape breaks down."
  {refs}
>
  {#snippet demo()}<FourierDemo />{/snippet}

  <h2>1. A drawing is a sum of circles</h2>
  <p>
    Treat each point of the drawing as a complex number <code>x + iy</code>. One
    circle is an arrow of fixed length spinning at a steady speed. Put a second
    arrow on the tip of the first, a third on the second, and so on. The tip of
    the last arrow traces a path.
  </p>
  <p>
    In 1807, while studying heat flow, Fourier showed that with the right
    lengths and starting angles, arrows spinning at speeds <code>0</code>,
    <code>±1</code>, <code>±2</code>, <code>±3</code>… turns per loop can trace
    any closed curve. The demo samples the drawing into 256 points and computes
    256 arrows whose tip passes through every point.
  </p>

  <h2>2. Take circles away</h2>
  <p>
    The demo sorts the circles from largest to smallest. Drag the slider down.
    One circle draws a circle, and two draw an ellipse-like loop. At around 10
    circles, the heart is within a few percent of the original. The readout on
    the right shows the average error.
  </p>
  <p>
    The large, slow circles set the overall shape. The small, fast ones add fine
    detail. Because the largest terms come first, a handful of numbers capture
    most of the drawing.
  </p>

  <h2>3. Corners are expensive</h2>
  <p>
    Load <code>infinity</code> and set 5 circles, then do the same with
    <code>star</code>. The smooth curve is already close, while the star's
    points look blunt. A sharp corner needs fast circles to change direction in
    a small space, and their radii shrink slowly with frequency. Corners are the
    last feature to sharpen as you add circles. Smooth shapes need few circles,
    while spiky shapes need many.
  </p>
  <p>
    A jump is worse than a corner. In a signal that leaps from one value to
    another, like a square wave in sound or a hard edge in a photo, cutting off
    the fast circles leaves an overshoot of about 9% next to the jump. Adding
    more circles squeezes the ripple closer to the jump, but never makes it
    smaller. This is the Gibbs phenomenon.
  </p>

  <h2>4. How JPEG and MP3 use this</h2>
  <p>
    Sound and images are signals too. JPEG splits a photo into 8×8 blocks and
    rewrites each block as a sum of cosine waves, the real-valued counterpart of
    these circles. A few slow waves hold most of the energy, so the encoder can
    quantise or drop the fast waves. MP3 applies the same idea to sound. Because
    hard edges act like jumps, dropping fast waves leaves the ripple from step
    3, which causes ringing around sharp edges in heavily compressed images.
  </p>

  <h2>5. Finding the circles</h2>
  <p>
    Each circle's size and starting angle come from one sum, the discrete
    Fourier transform:
  </p>
  <p><code>X[k] = (1/N) · Σ x[n] · e^(−2πi·k·n/N)</code></p>
  <p>
    This sum winds the drawing around the origin <code>k</code> times and
    averages the points. Any component spinning at speed <code>k</code> lines up
    and stays in the average, while other speeds cancel out. Computing the sum
    directly takes <code>N²</code> multiplications. In 1965, Cooley and Tukey
    published the fast Fourier transform, which cuts the work to roughly
    <code>N log N</code> operations.
  </p>
</LabPage>

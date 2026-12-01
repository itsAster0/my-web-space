<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import MatrixDemo from "$lib/lab/MatrixDemo.svelte";

  const refs = [
    {
      label: "G. Strang, Introduction to Linear Algebra, 6th ed., 2023",
      href: "https://math.mit.edu/~gs/linearalgebra/",
    },
    {
      label: "Eigenvalues and eigenvectors, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Eigenvalues_and_eigenvectors",
    },
    {
      label: "Singular value decomposition, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Singular_value_decomposition",
    },
  ];
</script>

<LabPage
  title="2×2 matrices"
  lede="A 2×2 matrix transforms every point in the plane. Where it sends the two unit basis vectors determines the entire linear map."
  {refs}
>
  {#snippet demo()}<MatrixDemo />{/snippet}

  <h2>1. Columns record the basis</h2>
  <p>
    A linear map leaves the origin fixed and keeps grid lines straight,
    parallel, and evenly spaced. Where it sends <code>î = (1, 0)</code> and
    <code>ĵ = (0, 1)</code> fixes where every other point goes. Those two landing
    vectors form the columns of the matrix:
  </p>
  <div class="eq">
    <math display="block">
      <mi>A</mi><mo>=</mo>
      <mrow
        ><mo>[</mo><mtable
          ><mtr><mtd><mi>a</mi></mtd><mtd><mi>b</mi></mtd></mtr><mtr
            ><mtd><mi>c</mi></mtd><mtd><mi>d</mi></mtd></mtr
          ></mtable
        ><mo>]</mo></mrow
      >
      <mo>,</mo><mspace width="1em" />
      <mi>A</mi><mi>î</mi><mo>=</mo><mo>(</mo><mi>a</mi><mo>,</mo><mi>c</mi><mo
        >)</mo
      ><mo>,</mo>
      <mspace width="0.5em" />
      <mi>A</mi><mi>ĵ</mi><mo>=</mo><mo>(</mo><mi>b</mi><mo>,</mo><mi>d</mi><mo
        >)</mo
      >
    </math>
  </div>
  <p>
    Any vector <code>(x, y)</code> maps to <code>x(a, c) + y(b, d)</code>, a
    linear combination of the two columns.
  </p>

  <h2>2. Determinant is signed area</h2>
  <p>
    The matrix maps the unit square to a parallelogram whose signed area is the
    determinant <code>ad − bc</code>. Every region in the plane scales in area
    by <code>|ad − bc|</code>. When the determinant is negative, the map
    reverses orientation like a reflection. When the determinant is 0, the plane
    collapses onto a line or a point, and the matrix has no inverse.
  </p>

  <h2>3. Eigenvectors keep their direction</h2>
  <p>
    Most vectors rotate to a new direction under a matrix. An eigenvector stays
    on its own line and scales by its eigenvalue <code>λ</code>:
  </p>
  <div class="eq">
    <math display="block">
      <mi>A</mi><mi>v</mi><mo>=</mo><mi>λ</mi><mi>v</mi>
      <mspace width="1em" /><mo>⟺</mo><mspace width="1em" />
      <msup><mi>λ</mi><mn>2</mn></msup><mo>−</mo><mo>(</mo><mi>a</mi><mo>+</mo
      ><mi>d</mi><mo>)</mo><mi>λ</mi>
      <mo>+</mo><mo>(</mo><mi>a</mi><mi>d</mi><mo>−</mo><mi>b</mi><mi>c</mi><mo
        >)</mo
      ><mo>=</mo><mn>0</mn>
    </math>
  </div>
  <p>
    The two eigenvalues multiply to the determinant and add to the trace
    <code>a + d</code>. For a 30° rotation, the quadratic has no real roots, so
    no real line stays fixed. A shear has a repeated eigenvalue and only one
    eigenvector line. A real symmetric matrix always has real eigenvalues and
    perpendicular eigenvectors.
  </p>

  <h2>4. Circles become ellipses</h2>
  <p>
    Any invertible 2×2 linear map turns the unit circle into an ellipse. Its
    semi-axes are the singular values <code>σ₁ ≥ σ₂</code>, the largest and
    smallest factors by which the matrix scales any vector, and their product
    equals <code>|det A|</code>. By the singular value decomposition, every
    matrix factors into a rotation, a stretch along two perpendicular axes, and
    a second rotation. Principal component analysis and low-rank image
    compression both rely on that factorisation.
  </p>
</LabPage>

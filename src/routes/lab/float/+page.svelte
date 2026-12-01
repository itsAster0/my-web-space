<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import FloatBits from "$lib/lab/FloatBits.svelte";

  const refs = [
    {
      label:
        "D. Goldberg, “What Every Computer Scientist Should Know About Floating-Point Arithmetic”, ACM Computing Surveys, 1991",
      href: "https://doi.org/10.1145/103162.103163",
    },
    {
      label: "IEEE Std 754-2019, IEEE Standard for Floating-Point Arithmetic",
      href: "https://doi.org/10.1109/IEEESTD.2019.8766229",
    },
    {
      label: "Double-precision floating-point format, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Double-precision_floating-point_format",
    },
    {
      label: "ECMA-262, The Number Type",
      href: "https://tc39.es/ecma262/#sec-ecmascript-language-types-number-type",
    },
  ];
</script>

<LabPage
  title="Floating point"
  lede="Every JavaScript number is 64 bits of base-2 scientific notation. Type a number to inspect its bits and the exact value stored in memory."
  {refs}
>
  {#snippet demo()}<FloatBits />{/snippet}

  <h2>1. Scientific notation in base 2</h2>
  <p>
    Decimal scientific notation like <code>6.02 × 10²³</code> stores a few
    digits and a power of 10 that places the decimal point. A double does the
    same in base 2. It uses one
    <span style="color: var(--color-orange)">sign</span> bit, eleven
    <span style="color: var(--color-purple)">exponent</span> bits, and fifty-two
    <span style="color: var(--color-link)">fraction</span> bits to represent
  </p>
  <p><code>(−1)^sign × 1.fraction × 2^(exponent − 1023)</code></p>
  <p>
    Load <code>1</code> and press <code>×2</code> a few times. Only the purple
    bits change because doubling a number adds 1 to the exponent. Every normal
    binary number starts with <code>1.</code>, so the format omits that leading
    bit and gives you 53 bits of precision in 52 bits of space.
  </p>

  <h2>2. Why 0.1 + 0.2 ≠ 0.3</h2>
  <p>
    In base 10, <code>1/3</code> repeats forever as <code>0.333…</code>. In base
    2, <code>1/10</code> repeats forever too. Load <code>0.1</code> and look at
    the blue bits. The pattern <code>1001 1001 1001 …</code> gets cut off at 52 bits
    and rounded. The stored value is slightly larger than one tenth, and the panel
    prints every digit.
  </p>
  <p>
    Now load <code>0.3</code>, press <code>pin</code>, and load
    <code>0.1 + 0.2</code>. Only the last bit is outlined. The two rounding
    errors add up and land one step past the double closest to 0.3, giving hex
    endings <code>…3333</code> and <code>…3334</code>. This is not specific to
    JavaScript. Python, C, Java, and any other language using IEEE 754 doubles
    return the same result.
  </p>

  <h2>3. Gaps that grow</h2>
  <p>
    No other double exists between two neighbouring values. The distance between
    them is one ulp, a unit in the last place, shown in the panel as
    <code>next gap</code>. Near 1 it is about <code>2.2e-16</code>. Each time
    the exponent increases by 1, the gap doubles because the same 52 fraction
    bits cover twice the range.
  </p>
  <p>
    Load <code>9007199254740991</code>, which is <code>2^53 − 1</code> and
    JavaScript's <code>Number.MAX_SAFE_INTEGER</code>. Press
    <code>+1 ulp ›</code> twice. The first step reaches <code>2^53</code>, where
    the gap jumps from 1 to 2. The second step lands on <code>…994</code>. Type
    <code>9007199254740993</code>, and the double rounds it to
    <code>…992</code> because 9007199254740993 cannot be represented as a double.
  </p>

  <h2>4. Patterns set aside for edge cases</h2>
  <ul>
    <li>
      <code>-0</code> is zero with the sign bit set. It equals <code>0</code>,
      but <code>1 / -0</code> produces <code>-Infinity</code>.
    </li>
    <li>
      <code>Infinity</code> has an exponent of all ones and a fraction of all
      zeros. Try <code>1e308 * 10</code>.
    </li>
    <li>
      <code>NaN</code> has an exponent of all ones and at least one fraction bit
      set. That allows roughly <code>2^53</code> distinct NaN bit patterns, and none
      of them equals itself.
    </li>
    <li>
      Subnormals have an exponent of all zeros. The hidden <code>1.</code>
      becomes <code>0.</code>, which lets values step down toward zero. The
      smallest positive double is <code>5e-324</code>, represented by a single
      fraction bit.
    </li>
  </ul>

  <h2>5. Living with rounding</h2>
  <p>
    Rounding error is tiny for most calculations, though a few common cases need
    care. Store money as integer cents rather than floating-point dollars.
    Compare computed floats with a tolerance such as
    <code>Math.abs(a − b) &lt; 1e-9</code> instead of <code>===</code>. For
    integers larger than <code>2^53</code>, use <code>BigInt</code>, which this
    page uses to print exact decimal values.
  </p>
</LabPage>

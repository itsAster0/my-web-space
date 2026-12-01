<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import HuffmanDemo from "$lib/lab/HuffmanDemo.svelte";

  const refs = [
    {
      label:
        "D. A. Huffman, “A Method for the Construction of Minimum-Redundancy Codes”, Proceedings of the IRE, 1952",
      href: "https://doi.org/10.1109/JRPROC.1952.273898",
    },
    {
      label:
        "C. E. Shannon, “A Mathematical Theory of Communication”, Bell System Technical Journal, 1948",
      href: "https://doi.org/10.1002/j.1538-7305.1948.tb01338.x",
    },
    {
      label:
        "T. Cover, J. Thomas, Elements of Information Theory, 2nd ed., 2006",
      href: "https://doi.org/10.1002/047174882X",
    },
  ];
</script>

<LabPage
  title="Huffman coding"
  lede="ASCII spends 8 bits on every character. Assigning short bit strings to common characters and long ones to rare characters packs the same text into fewer bits, down to a limit set by Shannon's entropy."
  {refs}
>
  {#snippet demo()}<HuffmanDemo />{/snippet}

  <h2>1. Prefix codes</h2>
  <p>
    If <code>a</code> is encoded as <code>0</code> and <code>b</code> as
    <code>01</code>, a decoder reading <code>01</code> cannot tell whether it
    saw <code>b</code> or <code>a</code> followed by another symbol. In a prefix code,
    no codeword begins with another codeword, so a left-to-right scan splits the bitstream
    unambiguously. Every prefix code corresponds to a binary tree with symbols at
    its leaves, reading 0 on a left branch and 1 on a right branch.
  </p>

  <h2>2. Huffman's algorithm</h2>
  <p>
    Count how often each symbol occurs. Repeatedly merge the two lowest-count
    nodes under a new parent whose count is their sum until one root node
    remains. Rare symbols join early and sit deep in the tree with long codes,
    while frequent symbols stay near the root with short codes.
  </p>
  <p>
    David Huffman wrote this algorithm in 1951 as a term paper for Robert Fano's
    class at MIT. The earlier Shannon-Fano method split symbols top-down and did
    not always produce the shortest encoding. Huffman's bottom-up merge is
    always optimal among prefix codes for the same symbol counts.
  </p>

  <h2>3. Entropy is the floor</h2>
  <p>
    Claude Shannon defined the entropy of a source whose symbols have
    probabilities <code>pᵢ</code>:
  </p>
  <div class="eq">
    <math display="block">
      <mi>H</mi><mo>=</mo><mo>−</mo><munder><mo>∑</mo><mi>i</mi></munder>
      <msub><mi>p</mi><mi>i</mi></msub><msub><mi>log</mi><mn>2</mn></msub><msub
        ><mi>p</mi><mi>i</mi></msub
      >
    </math>
  </div>
  <p>
    No uniquely decodable code can average fewer than <i>H</i> bits per symbol.
    A Huffman code averages <code>L̄</code> bits per symbol and always stays within
    one bit of that lower bound:
  </p>
  <div class="eq">
    <math display="block">
      <mi>H</mi><mo>≤</mo><mover><mi>L</mi><mo>¯</mo></mover><mo>&lt;</mo><mi
        >H</mi
      ><mo>+</mo><mn>1</mn>
    </math>
  </div>

  <h2>4. Exact bounds and wasted bits</h2>
  <p>
    The ideal code length for a symbol of probability <i>p</i> is
    <code>−log₂ p</code> bits. Because every codeword must have an integer
    number of bits, Huffman coding achieves <code>L̄ = H</code> only when every
    symbol probability is a power of ½. In <code>abcdefgh</code>, all eight
    letters have probability 1/8 and take 3 bits each, matching <i>H</i> = 3
    exactly. In <code>aaaaaaab</code>, the entropy is about 0.54 bits per
    symbol, yet each symbol still takes a full bit. Arithmetic coding and
    asymmetric numeral systems avoid that integer-bit penalty by encoding many
    symbols together.
  </p>

  <h2>5. Kraft's inequality</h2>
  <p>
    A binary prefix code with codeword lengths <code>ℓᵢ</code> exists if and
    only if <code>Σ 2^(−ℓᵢ) ≤ 1</code>. Every internal node in a Huffman tree
    has two children, so the sum equals 1 and no branch goes unused.
  </p>
</LabPage>

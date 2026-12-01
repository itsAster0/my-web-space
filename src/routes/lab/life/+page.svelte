<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import LifeBoard from "$lib/lab/LifeBoard.svelte";
  import RuleCards from "$lib/lab/RuleCards.svelte";

  const refs = [
    {
      label:
        "M. Gardner, “The fantastic combinations of John Conway's new solitaire game ‘life’”, Scientific American, October 1970",
      href: "https://web.stanford.edu/class/sts145/Library/life.pdf",
    },
    {
      label: "Conway's Game of Life, Wikipedia",
      href: "https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life",
    },
    {
      label:
        "E. Berlekamp, J. Conway, R. Guy, Winning Ways for Your Mathematical Plays, 1982",
      href: "https://en.wikipedia.org/wiki/Winning_Ways_for_Your_Mathematical_Plays",
    },
    {
      label: "P. Rendell, a Turing machine built in Life, 2000",
      href: "http://rendell-attic.org/gol/tm.htm",
    },
  ];
</script>

<LabPage
  title="Game of Life"
  lede="A grid of cells updates on its own under one local rule. That rule is enough to build moving shapes and a working computer."
  {refs}
>
  {#snippet demo()}<LifeBoard />{/snippet}

  <h2>1. The rule</h2>
  <p>
    Every cell is alive or dead. Each generation, every cell counts its eight
    neighbours and all of them update at once:
  </p>
  <RuleCards />
  <p>
    That is the whole game. Its short name is <code>B3/S23</code>, meaning born
    with 3 neighbours and survives with 2 or 3. Pause the board and hover any
    cell. The blue box outlines the eight neighbours it counts, and the status
    line tells you what the cell will do next.
  </p>

  <h2>2. Still lifes and oscillators</h2>
  <p>
    Most random grids settle into static blocks, like the 2×2 square, or
    repeating loops. Load <code>blinker</code> with key <code>8</code> and step
    forward with <code>›</code>. Three cells flip between a row and a column on
    every turn. <code>pulsar</code> repeats every 3 generations.
  </p>

  <h2>3. Things that move</h2>
  <p>
    Load <code>glider</code>. Five cells rebuild themselves one square
    diagonally every four generations, so the shape travels. Use
    <code>‹</code> to run it backwards and watch the four phases.
  </p>
  <p>
    Conway offered $50 for any pattern that grows forever. Bill Gosper won the
    prize in 1970 with the <code>gosper gun</code>, which fires a new glider
    every 30 generations. On this board the edges wrap, so those gliders loop
    around and hit the gun. Switch <code>wrap</code> to <code>dead</code> so gliders
    disappear at the border.
  </p>

  <h2>4. Small seeds, long lives</h2>
  <p>
    Some small patterns run for hundreds or thousands of generations before
    settling. People call them methuselahs. <code>r-pentomino</code> starts with
    five cells and takes 1103 generations to stabilise. <code>diehard</code>
    grows, shrinks, and vanishes at generation 130. Watch the population sparkline
    to track it.
  </p>

  <h2>5. It can compute anything</h2>
  <p>
    Streams of gliders can carry bits, and collisions between them can act as
    logic gates. Berlekamp, Conway, and Guy proved in 1982 that Life is Turing
    complete, and Paul Rendell built a working Turing machine inside it in 2000.
    There is no general shortcut for predicting a pattern. In most cases, you
    have to run it to see what happens.
  </p>

  <h2>6. Change the rule</h2>
  <p>
    Click the rule string under the board to switch rules. HighLife,
    <code>b36/s23</code>, adds one birth count and gains a pattern that copies
    itself. Seeds, <code>b2/s</code>, kills every live cell each turn and still
    grows outward. Press <code>?</code> on the board to see all keyboard shortcuts.
  </p>
</LabPage>

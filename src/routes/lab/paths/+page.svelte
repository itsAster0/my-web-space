<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import PathsDemo from "$lib/lab/PathsDemo.svelte";

  const refs = [
    {
      label:
        "E. W. Dijkstra, “A note on two problems in connexion with graphs”, Numerische Mathematik, 1959",
      href: "https://doi.org/10.1007/BF01386390",
    },
    {
      label:
        "P. E. Hart, N. J. Nilsson, B. Raphael, “A Formal Basis for the Heuristic Determination of Minimum Cost Paths”, IEEE Transactions on Systems Science and Cybernetics, 1968",
      href: "https://doi.org/10.1109/TSSC.1968.300136",
    },
    {
      label: "A. Patel, “Introduction to the A* Algorithm”, Red Blob Games",
      href: "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
    },
    {
      label: "A* search algorithm, Wikipedia",
      href: "https://en.wikipedia.org/wiki/A*_search_algorithm",
    },
  ];
</script>

<LabPage
  title="Pathfinding"
  lede="Three algorithms search for the shortest route across the same grid. Compare how many cells each one inspects before reaching the goal."
  {refs}
>
  {#snippet demo()}<PathsDemo />{/snippet}

  <h2>1. The flood</h2>
  <p>
    Pick <code>5 empty</code> and <code>bfs</code>. Breadth-first search checks
    every cell one step from the start, then every cell two steps away, then
    three. The light blue cells are the frontier, the cells the search has
    discovered but not expanded yet. They spread in a diamond because all cells
    at the same step count form a diamond when moves are restricted to four
    directions.
  </p>
  <p>
    Because it expands ring by ring, the first path that reaches the goal uses
    the fewest steps. The same method works on any graph, such as social
    connections or links between web pages.
  </p>

  <h2>2. When steps aren't equal</h2>
  <p>
    Load <code>2 swamp</code>. The purple cells are mud and cost 5 to enter. Run
    <code>bfs</code>, and it cuts straight through the mud because it only
    counts steps. Switch to <code>dijkstra</code>. Its frontier slows inside the
    mud and expands faster around the dry border, finding a longer route with a
    lower total cost.
  </p>
  <p>
    Dijkstra uses a priority queue to always expand the cell with the lowest
    total cost so far, called <code>g</code>. When a cell leaves the queue, no
    cheaper route to it can exist because every remaining frontier cell already
    costs at least as much. Hover any cell to see its <code>g</code>.
  </p>

  <h2>3. Guiding the search with A*</h2>
  <p>
    Dijkstra expands in every direction, including away from the goal. A* adds
    an estimate <code>h</code> of the remaining distance to the goal and expands
    the cell with the lowest <code>f = g + h</code>. Here <code>h</code> is the Manhattan
    distance, the number of steps to the goal if there were no walls.
  </p>
  <p>
    Load <code>1 u-trap</code> and compare. Dijkstra looks at most of the map. A*
    heads toward the goal, fills the inside of the wall, routes around the rim, and
    finishes after visiting about a third as many cells. The summary line under the
    grid tracks the counts for all three algorithms.
  </p>

  <h2>4. Why the estimate must never overshoot</h2>
  <p>
    A* finds the same path cost as Dijkstra on every map above. That guarantee
    holds only when <code>h</code> never overestimates the true remaining cost. Manhattan
    distance stays under the true cost because walls and mud can only make a trip
    longer. An estimate with that property is called admissible.
  </p>
  <p>
    If <code>h</code> overshoots, A* can skip a cheaper route whose estimate
    looks too high. When <code>h</code> is zero everywhere, A* behaves
    identically to Dijkstra. The closer <code>h</code> gets to the true cost
    without exceeding it, the fewer cells A* inspects. Turning diagonals on
    switches <code>h</code> to octile distance, which accounts for diagonal steps.
  </p>

  <h2>5. Break it yourself</h2>
  <p>
    Drag <code>S</code> or <code>G</code> after a search finishes to re-solve as
    you move. Left-drag to draw walls, right-drag to erase, and switch the brush
    to <code>mud ×5</code> to place mud. Close walls all the way around the goal to
    see A* lose its advantage. With no path through, all three algorithms inspect
    every reachable cell before stopping.
  </p>
</LabPage>

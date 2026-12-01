<script lang="ts">
  import LabPage from "$lib/components/LabPage.svelte";
  import MazeDemo from "$lib/lab/MazeDemo.svelte";

  const refs = [
    {
      label:
        "J. B. Kruskal, “On the shortest spanning subtree of a graph and the traveling salesman problem”, Proc. AMS, 1956",
      href: "https://doi.org/10.1090/S0002-9939-1956-0078686-7",
    },
    {
      label:
        "R. C. Prim, “Shortest connection networks and some generalizations”, Bell System Technical Journal, 1957",
      href: "https://doi.org/10.1002/j.1538-7305.1957.tb01515.x",
    },
    {
      label:
        "D. B. Wilson, “Generating random spanning trees more quickly than the cover time”, STOC, 1996",
      href: "https://doi.org/10.1145/237814.237880",
    },
    {
      label: "J. Buck, Mazes for Programmers, 2015",
      href: "https://pragprog.com/titles/jbmaze/mazes-for-programmers/",
    },
  ];
</script>

<LabPage
  title="Maze generation"
  lede="A maze with a unique route between any two rooms is a spanning tree of the grid. Four classical algorithms construct that tree with distinct corridor structures."
  {refs}
>
  {#snippet demo()}<MazeDemo />{/snippet}

  <h2>1. A maze is a tree</h2>
  <p>
    Model each room as a vertex and each open doorway as an edge. A perfect maze
    has no loops and connects every room to every other room. A connected
    acyclic graph is a tree, and one that includes every vertex of the grid is a
    spanning tree. That fixes the number of open passages:
  </p>
  <div class="eq">
    <math display="block"
      ><mi>E</mi><mo>=</mo><mi>V</mi><mo>−</mo><mn>1</mn></math
    >
  </div>
  <p>
    On a 19 × 11 grid of 209 rooms, every perfect maze has 208 open passages,
    regardless of which algorithm carved it.
  </p>

  <h2>2. Depth-first search</h2>
  <p>
    Randomised depth-first search steps from the current room to a random
    unvisited neighbour and removes the wall between them. When no unvisited
    neighbour remains, it backtracks until a branch opens. Because the walk
    branches only when forced to retreat, it produces long, winding corridors
    and few dead ends.
  </p>

  <h2>3. Kruskal's algorithm</h2>
  <p>
    Randomised Kruskal's algorithm shuffles all interior walls and checks them
    one by one. It removes a wall only when the two rooms beside it belong to
    different connected components, and a union-find structure tracks those
    merges in nearly constant amortised time. Disconnected pockets form across
    the grid at once and join until one spanning tree remains.
  </p>

  <h2>4. Prim's algorithm</h2>
  <p>
    Randomised Prim's algorithm grows one connected region outward from a single
    starting room. At each step it picks a random frontier wall on the border of
    that region and opens it if the room beyond is unvisited. Because growth
    radiates outward in all directions, Prim's algorithm creates many short
    branches and far more dead ends than depth-first search.
  </p>

  <h2>5. Wilson's algorithm</h2>
  <p>
    Wilson's algorithm puts one room in the tree, picks any remaining room, and
    takes a random walk until the walk hits the tree. Whenever the walk crosses
    its own trail, it erases the loop before continuing, then adds the surviving
    loop-free path to the tree. David Wilson proved in 1996 that this samples
    every spanning tree of the grid with equal probability. The other three
    methods favour particular tree shapes.
  </p>

  <h2>6. Solving a tree</h2>
  <p>
    Because a spanning tree has only one simple path between any two rooms, BFS,
    Dijkstra's algorithm, and A* from the
    <a href="/lab/paths">pathfinding note</a> all return the exact same route. They
    differ only in how many dead-end branches they visit before reaching the destination.
  </p>
</LabPage>

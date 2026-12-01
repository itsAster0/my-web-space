type Cells = [number, number][];

/** Read a pattern drawn with "O" for live cells, one string per row. */
const art = (...rows: string[]): Cells =>
  rows.flatMap((row, y) =>
    [...row].flatMap((ch, x): Cells => (ch === "O" ? [[x, y]] : [])),
  );

// Pulsar: four arms, mirrored, period 3.
const pulsar: Cells = [];
for (const a of [0, 5, 7, 12])
  for (const b of [2, 3, 4, 8, 9, 10]) pulsar.push([b, a], [a, b]);

/** Classic patterns, with what kind of thing each one is. */
export const patterns: Record<string, { tag: string; cells: Cells }> = {
  "gosper gun": {
    tag: "gun · p30",
    cells: art(
      "........................O",
      "......................O.O",
      "............OO......OO............OO",
      "...........O...O....OO............OO",
      "OO........O.....O...OO",
      "OO........O...O.OO....O.O",
      "..........O.....O.......O",
      "...........O...O",
      "............OO",
    ),
  },
  glider: { tag: "ship · c/4", cells: art(".O", "..O", "OOO") },
  lwss: { tag: "ship · c/2", cells: art(".O..O", "O", "O...O", "OOOO") },
  "r-pentomino": { tag: "methuselah", cells: art(".OO", "OO", ".O") },
  acorn: { tag: "methuselah", cells: art(".O", "...O", "OO..OOO") },
  diehard: { tag: "dies at 130", cells: art("......O", "OO", ".O...OOO") },
  pulsar: { tag: "osc · p3", cells: pulsar },
  blinker: { tag: "osc · p2", cells: art("OOO") },
};

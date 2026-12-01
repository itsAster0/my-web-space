<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";

  // Each card: a 3×3 neighbourhood (index 4 is the cell in question), and what happens to it.
  const cards = [
    {
      name: "too few",
      cells: [0, 0, 0, 0, 1, 1, 0, 0, 0],
      after: 0,
      why: "1 neighbour, dies",
    },
    {
      name: "survives",
      cells: [1, 0, 0, 0, 1, 1, 0, 0, 0],
      after: 1,
      why: "2 neighbours, lives",
    },
    {
      name: "too many",
      cells: [1, 1, 0, 1, 1, 0, 0, 1, 0],
      after: 0,
      why: "4 neighbours, dies",
    },
    {
      name: "born",
      cells: [0, 1, 0, 0, 0, 1, 0, 1, 0],
      after: 1,
      why: "3 neighbours, born",
    },
  ];

  const s = stylex.create({
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(7.5rem, 1fr))",
      gap: 10,
      marginBlock: 20,
    },
    card: {
      padding: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      color: color["--color-subtle"],
    },
    row: { display: "flex", alignItems: "center", gap: 6 },
    svg: { width: 36, height: 36 },
    name: { color: color["--color-fg"], marginBottom: 6 },
    why: { marginTop: 6, marginBottom: 0 },
  });
</script>

<div {...stylex.attrs(s.grid)}>
  {#each cards as c (c.name)}
    <figure {...stylex.attrs(s.card)}>
      <figcaption {...stylex.attrs(s.name)}>{c.name}</figcaption>
      <div {...stylex.attrs(s.row)} aria-hidden="true">
        {#each [c.cells, [...c.cells.slice(0, 4), c.after, ...c.cells.slice(5)]] as cells, k (k)}
          {#if k === 1}<span>→</span>{/if}
          <svg viewBox="0 0 30 30" {...stylex.attrs(s.svg)}>
            {#each cells as on, i (i)}
              <rect
                x={(i % 3) * 10 + 1}
                y={Math.floor(i / 3) * 10 + 1}
                width="8"
                height="8"
                rx="1.5"
                fill={on ? (i === 4 ? "#3fb950" : "#9198a1") : "#21262d"}
                stroke={i === 4 ? "#4493f8" : "none"}
                stroke-width="1"
              />
            {/each}
          </svg>
        {/each}
      </div>
      <p {...stylex.attrs(s.why)}>{c.why}</p>
    </figure>
  {/each}
</div>

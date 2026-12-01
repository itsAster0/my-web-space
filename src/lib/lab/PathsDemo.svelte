<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import { query, setQuery } from "./url";
  import { carve, generate, type Gen } from "./maze";
  import { mulberry32 } from "./rng";
  import { color, font } from "$lib/tokens.stylex";
  import Btn from "./Btn.svelte";
  import {
    EMPTY,
    H,
    MAPS,
    MUD,
    W,
    WALL,
    heuristic,
    search,
    type Algo,
    type Board,
  } from "./paths";

  const ALGOS: Algo[] = ["bfs", "dijkstra", "a*"];
  const NAMES = Object.keys(MAPS);
  const SPEEDS = [15, 60, 240];

  let mapName = $state("u-trap");
  let board: Board = $state(MAPS["u-trap"].make());
  let algo: Algo = $state("a*");
  let diag = $state(false);
  let speed = $state(1);
  let brush = $state(WALL);
  let n = $state(0); // expansions shown so far
  let running = $state(false);
  let hover: number | null = $state(null);
  let canvas: HTMLCanvasElement | undefined = $state();

  const result = $derived(search(board, algo, diag));
  // Every algorithm on the same map, for the comparison line.
  const all = $derived(ALGOS.map((a) => ({ a, r: search(board, a, diag) })));
  const done = $derived(n >= result.steps);

  function load(name: string) {
    mapName = name;
    board = MAPS[name].make();
    n = 0;
    running = true;
  }

  function choose(a: Algo) {
    algo = a;
    n = 0;
    running = true;
  }

  let ready = $state(false);

  onMount(() => {
    const q = query();
    const m = q.get("map");
    if (m && m in MAPS) load(m);
    // ?maze=wilson:3 opens a maze from the maze note, carved with the same seed.
    const [gen, seed] = (q.get("maze") ?? "").split(":");
    if (["dfs", "kruskal", "prim", "wilson"].includes(gen) && Number.isInteger(+seed)) {
      board = carve(generate(gen as Gen, mulberry32(+seed)));
      mapName = "custom";
    }
    const a = q.get("algo");
    if (a && (ALGOS as string[]).includes(a)) algo = a as Algo;
    diag = q.get("diag") === "8";
    running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!running) n = Infinity;
    tick().then(() => (ready = true));
  });

  // Keep the link in sync so it reopens this map and algorithm.
  $effect(() => {
    if (!ready) return;
    setQuery({
      map: mapName === "custom" ? null : mapName,
      algo,
      diag: diag ? "8" : null,
    });
  });

  $effect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    let carry = 0;
    const frame = (now: number) => {
      carry += ((now - last) / 1000) * SPEEDS[speed];
      last = now;
      const k = Math.floor(carry);
      carry -= k;
      if (k) n = Math.min(n + k, result.steps);
      if (n >= result.steps) running = false;
      else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  });

  $effect(() => {
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    const cw = canvas.clientWidth;
    canvas.width = cw * dpr;
    canvas.height = ((cw * H) / W) * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c = cw / W;
    const { cells, start, goal } = board;
    const { openedAt, closedAt, g, path } = result;
    let gMax = 1;
    for (let i = 0; i < W * H; i++)
      if (closedAt[i] >= 0 && closedAt[i] < n && g[i] > gMax) gMax = g[i];
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, cw, c * H);
    for (let i = 0; i < W * H; i++) {
      const x = (i % W) * c;
      const y = Math.floor(i / W) * c;
      if (cells[i] === WALL) {
        ctx.fillStyle = "#30363d";
        ctx.fillRect(x, y, c, c);
        continue;
      }
      if (cells[i] === MUD) {
        ctx.fillStyle = "#2a2140";
        ctx.fillRect(x, y, c, c);
      }
      const closed = closedAt[i] >= 0 && closedAt[i] < n;
      const open = !closed && openedAt[i] >= 0 && openedAt[i] <= n;
      if (closed) {
        // Darker the further from the start, so the wave reads as rings.
        ctx.fillStyle = `rgba(68, 147, 248, ${0.55 - 0.4 * (g[i] / gMax)})`;
        ctx.fillRect(x + 0.5, y + 0.5, c - 1, c - 1);
      } else if (open && n < result.steps) {
        ctx.fillStyle = "#79c0ff";
        ctx.fillRect(x + 1.5, y + 1.5, c - 3, c - 3);
      }
    }
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let x = 1; x < W; x++) ctx.strokeRect(x * c, 0, 0, c * H);
    for (let y = 1; y < H; y++) ctx.strokeRect(0, y * c, cw, 0);
    const mid = (i: number): [number, number] => [
      (i % W) * c + c / 2,
      Math.floor(i / W) * c + c / 2,
    ];
    if (n >= result.steps && path.length) {
      ctx.strokeStyle = "#d29922";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      path.forEach((i, k) =>
        k ? ctx.lineTo(...mid(i)) : ctx.moveTo(...mid(i)),
      );
      ctx.stroke();
    }
    if (hover !== null && algo === "a*" && cells[hover] !== WALL) {
      ctx.strokeStyle = "rgba(230,237,243,0.35)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(...mid(hover));
      ctx.lineTo(...mid(goal));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const [i, col, label] of [
      [start, "#3fb950", "S"],
      [goal, "#d29922", "G"],
    ] as const) {
      ctx.fillStyle = col;
      ctx.fillRect((i % W) * c, Math.floor(i / W) * c, c, c);
      ctx.fillStyle = "#0d1117";
      ctx.font = `600 ${Math.round(c * 0.7)}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, ...mid(i));
    }
    if (hover !== null) {
      ctx.strokeStyle = "#e6edf3";
      ctx.lineWidth = 1;
      ctx.strokeRect(
        (hover % W) * c + 0.5,
        Math.floor(hover / W) * c + 0.5,
        c - 1,
        c - 1,
      );
    }
  });

  // ---- drawing ----

  let drag: "start" | "goal" | number | null = null;

  function cellAt(e: PointerEvent) {
    const c = canvas!.clientWidth / W;
    const x = Math.floor(e.offsetX / c);
    const y = Math.floor(e.offsetY / c);
    return x >= 0 && y >= 0 && x < W && y < H ? y * W + x : null;
  }

  function edit(next: Board) {
    board = next;
    mapName = "custom";
    // A finished search re-solves instantly while you edit; otherwise start over.
    if (!done) n = 0;
    else n = Infinity;
  }

  function onDown(e: PointerEvent) {
    const i = cellAt(e);
    if (i === null) return;
    canvas!.setPointerCapture(e.pointerId);
    if (i === board.start) drag = "start";
    else if (i === board.goal) drag = "goal";
    // The first cell decides whether this drag paints or erases.
    else drag = e.button === 2 || board.cells[i] === brush ? EMPTY : brush;
    onMove(e);
  }

  function onMove(e: PointerEvent) {
    const i = cellAt(e);
    hover = i;
    if (drag === null || i === null) return;
    const { cells, start, goal } = board;
    if (drag === "start" || drag === "goal") {
      if (cells[i] === WALL || i === (drag === "start" ? goal : start)) return;
      if (i !== board[drag]) edit({ ...board, [drag]: i });
    } else if (i !== start && i !== goal && cells[i] !== drag) {
      const next = cells.slice();
      next[i] = drag;
      edit({ ...board, cells: next });
    }
  }

  function onKey(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const actions: Record<string, () => void> = {
      " ": toggle,
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      r: () => (n = 0),
      "1": () => choose("bfs"),
      "2": () => choose("dijkstra"),
      "3": () => choose("a*"),
    };
    const act = actions[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  }

  function toggle() {
    if (done) n = 0;
    running = !running;
  }

  function step(d: number) {
    running = false;
    n = Math.max(0, Math.min(Math.min(n, result.steps) + d, result.steps));
  }

  const visited = $derived(Math.min(n, result.steps));
  const cost = $derived(result.cost);
  const readout = $derived.by(() => {
    if (hover === null) return null;
    const { g } = result;
    const h = heuristic(hover, board.goal, diag);
    const x = hover % W;
    const y = Math.floor(hover / W);
    const cell = board.cells[hover];
    const at = `(${x}, ${y})`;
    if (cell === WALL) return `${at} · wall`;
    const mud = cell === MUD ? " · mud ×5" : "";
    const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
    const known = result.openedAt[hover] >= 0 && result.openedAt[hover] <= n;
    if (!known)
      return algo === "a*"
        ? `${at} · not reached · estimate h ${fmt(h)}${mud}`
        : `${at} · not reached${mud}`;
    if (algo === "a*")
      return `${at} · g ${fmt(g[hover])} + h ${fmt(h)} = f ${fmt(g[hover] + h)}${mud}`;
    return `${at} · ${algo === "bfs" ? "hops" : "cost"} ${fmt(g[hover])}${mud}`;
  });

  const chipTop = $derived(hover !== null && hover >= (W * H) / 2);

  const s = stylex.create({
    frame: {
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border"],
        ":focus-within": color["--color-border-strong"],
      },
      backgroundColor: color["--color-bg"],
      overflow: "hidden",
      outlineStyle: "none",
    },
    stage: { position: "relative" },
    chip: {
      position: "absolute",
      left: 8,
      paddingBlock: 2,
      paddingInline: 8,
      borderRadius: 4,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-fg"],
      fontVariantNumeric: "tabular-nums",
      whiteSpace: "nowrap",
      pointerEvents: "none",
    },
    chipTop: { top: 8 },
    chipBottom: { bottom: 8 },
    canvas: {
      display: "block",
      width: "100%",
      aspectRatio: "40 / 24",
      cursor: "crosshair",
      touchAction: "none",
    },
    strip: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: 2,
      rowGap: 4,
      minHeight: 32,
      paddingBlock: 4,
      paddingInline: 6,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
      fontVariantNumeric: "tabular-nums",
    },
    sep: {
      paddingInline: 4,
      color: color["--color-border-strong"],
      userSelect: "none",
    },
    right: { marginLeft: "auto", paddingInline: 4 },
    fg: { color: color["--color-fg"] },
    dotOn: { color: color["--color-green"] },
    orange: { color: color["--color-orange"] },
    purple: { color: color["--color-purple"] },
    select: {
      appearance: "none",
      paddingBlock: 2,
      paddingInline: 6,
      borderRadius: 4,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-fg"],
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
      },
      cursor: "pointer",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
    compare: {
      display: "flex",
      flexWrap: "wrap",
      columnGap: 16,
      rowGap: 2,
      marginTop: 8,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
      fontVariantNumeric: "tabular-nums",
    },
    item: { whiteSpace: "nowrap" },
    on: { color: color["--color-fg"] },
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  tabindex="0"
  role="group"
  aria-label="pathfinding grid. space runs, arrows step, 1 2 3 pick the algorithm"
  onkeydown={onKey}
  {...stylex.attrs(s.frame)}
>
  <div {...stylex.attrs(s.stage)}>
    <canvas
      bind:this={canvas}
      aria-label="pathfinding grid with start, goal, walls, and mud"
      onpointerdown={onDown}
      onpointermove={onMove}
      onpointerup={() => (drag = null)}
      onpointerleave={() => (hover = drag === null ? null : hover)}
      oncontextmenu={(e) => e.preventDefault()}
      {...stylex.attrs(s.canvas)}
    ></canvas>
    {#if readout}
      <!-- Sits on the half of the grid away from the cursor. -->
      <div
        aria-live="polite"
        {...stylex.attrs(s.chip, chipTop ? s.chipTop : s.chipBottom)}
      >
        {readout}
      </div>
    {/if}
  </div>

  <div {...stylex.attrs(s.strip)}>
    <Btn pressed={running} label={running ? "pause" : "run"} onclick={toggle}>
      <span {...stylex.attrs(running && s.dotOn)}>{running ? "●" : "○"}</span>
      {running ? "pause" : done ? "rerun" : "run"}
    </Btn>
    <Btn label="step back" title="step back (←)" onclick={() => step(-1)}>‹</Btn
    >
    <Btn label="step" title="step (→)" onclick={() => step(1)}>›</Btn>
    <Btn
      title="clear the search, keep the map (r)"
      onclick={() => ((n = 0), (running = false))}>reset</Btn
    >
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    draw
    <Btn pressed={brush === WALL} onclick={() => (brush = WALL)}>wall</Btn>
    <Btn pressed={brush === MUD} onclick={() => (brush = MUD)}
      ><span {...stylex.attrs(s.purple)}>mud ×5</span></Btn
    >
    <span {...stylex.attrs(s.right)}>
      visited <span {...stylex.attrs(s.fg)}>{visited}</span>
      {#if done}· cost <span {...stylex.attrs(s.orange)}
          >{Number.isFinite(cost) ? +cost.toFixed(1) : "no path"}</span
        >{/if}
    </span>
  </div>

  <div {...stylex.attrs(s.strip)}>
    {#each ALGOS as a, i (a)}
      <Btn pressed={algo === a} title="{a} ({i + 1})" onclick={() => choose(a)}
        >{a}</Btn
      >
    {/each}
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <select
      aria-label="map"
      value={mapName}
      onchange={(e) => load(e.currentTarget.value)}
      {...stylex.attrs(s.select)}
    >
      {#if mapName === "custom"}<option value="custom">custom ▾</option>{/if}
      {#each NAMES as name, i (name)}
        <option value={name}>{i + 1} {name} ▾</option>
      {/each}
    </select>
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn
      pressed={diag}
      title="allow diagonal moves"
      onclick={() => ((diag = !diag), (n = done ? Infinity : 0))}
      ><span {...stylex.attrs(diag && s.orange)}
        >{diag ? "8-dir" : "4-dir"}</span
      ></Btn
    >
    <Btn title="speed" onclick={() => (speed = (speed + 1) % SPEEDS.length)}
      >{SPEEDS[speed]}/s</Btn
    >
    <span {...stylex.attrs(s.right)}
      >{mapName === "custom" ? "your map" : MAPS[mapName].note}</span
    >
  </div>
</div>

<div aria-live="polite" {...stylex.attrs(s.compare)}>
  <span>visited / cost</span>
  {#each all as row (row.a)}
    <span
      title="{row.a} visited {row.r.steps} cells, path cost {row.r.cost}"
      {...stylex.attrs(s.item, row.a === algo && s.on)}
      >{row.a}
      {row.r.steps}/{Number.isFinite(row.r.cost)
        ? +row.r.cost.toFixed(1)
        : "∞"}</span
    >
  {/each}
</div>

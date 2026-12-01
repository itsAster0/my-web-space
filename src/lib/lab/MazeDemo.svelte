<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { solve } from "./challenge";
  import { query, setQuery } from "./url";
  import { carve, deadEnds, generate, V, type Gen } from "./maze";
  import { onScreen } from "./onscreen";
  import { H, W, search, WALL, type Algo } from "./paths";
  import { mulberry32 } from "./rng";
  import { fit, still, ui } from "./ui";
  import { color } from "$lib/tokens.stylex";

  const GENS: { id: Gen; label: string; note: string }[] = [
    {
      id: "dfs",
      label: "depth-first",
      note: "Depth-first search walks until trapped and then backtracks. It produces long corridors and few dead ends.",
    },
    {
      id: "kruskal",
      label: "kruskal",
      note: "Kruskal's algorithm checks walls in random order and opens any wall that joins two separate components.",
    },
    {
      id: "prim",
      label: "prim",
      note: "Prim's algorithm expands one region from its frontier. It produces short branches and many dead ends.",
    },
    {
      id: "wilson",
      label: "wilson",
      note: "Wilson's algorithm runs loop-erased random walks so every spanning tree has equal probability.",
    },
  ];

  let gen: Gen = $state("dfs");
  let seed = $state(1);
  let k = $state(0);
  let canvas: HTMLCanvasElement | undefined = $state();
  let algo: Algo = $state("a*");
  // Walk mode: you move with the arrow keys and race the solver.
  let walking = $state(false);
  let me = $state(0);
  let moves = $state(0);
  let ready = $state(false);

  onMount(() => {
    const q = query();
    const g = q.get("gen");
    if (g && GENS.some((x) => x.id === g)) gen = g as Gen;
    const sd = Number(q.get("seed"));
    if (Number.isInteger(sd) && sd > 0) seed = sd;
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready)
      setQuery({
        gen: gen === "dfs" ? null : gen,
        seed: seed === 1 ? null : String(seed),
      });
  });

  const edges = $derived(generate(gen, mulberry32(seed)));
  const done = $derived(k >= edges.length);
  const board = $derived(carve(edges));
  const reached = $derived(walking && me === board.goal);
  const solved = $derived(
    done && (!walking || reached) ? search(board, algo, false) : null,
  );
  $effect(() => {
    if (reached) solve("/lab/maze");
  });

  function walk() {
    walking = true;
    k = edges.length;
    me = board.start;
    moves = 0;
    canvas?.focus();
  }
  function onKey(e: KeyboardEvent) {
    if (!walking || reached) return;
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[
      e.key
    ];
    if (!d) return;
    e.preventDefault();
    const next = me + d;
    if (board.cells[next] === WALL) return;
    me = next;
    moves++;
  }

  // Replay the carving whenever the maze changes.
  $effect(() => {
    void edges;
    walking = false;
    if (!canvas) return;
    if (still()) {
      k = edges.length;
      return;
    }
    k = 0;
    const vis = onScreen(canvas);
    const per = Math.ceil(edges.length / 150); // about 2.5 s at 60 fps
    let raf = requestAnimationFrame(function frame() {
      if (vis.on) k = Math.min(edges.length, k + per);
      if (k < edges.length) raf = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(raf);
      vis.stop();
    };
  });

  $effect(() => {
    if (!canvas) return;
    const board = carve(edges, k);
    void [me, walking];
    const { ctx, W: cw, H: ch } = fit(canvas);
    const c = cw / W;
    ctx.clearRect(0, 0, cw, ch);
    for (let i = 0; i < W * H; i++) {
      const closed = solved && solved.closedAt[i] >= 0;
      ctx.fillStyle =
        board.cells[i] === WALL
          ? "#21262d"
          : closed
            ? "rgba(68,147,248,0.22)"
            : "#0d1117";
      ctx.fillRect((i % W) * c, Math.floor(i / W) * c, c + 0.3, c + 0.3);
    }
    if (solved) {
      ctx.strokeStyle = "#d29922";
      ctx.lineWidth = c * 0.35;
      ctx.lineJoin = "round";
      ctx.beginPath();
      solved.path.forEach((i, n) => {
        const x = (i % W) * c + c / 2;
        const y = Math.floor(i / W) * c + c / 2;
        if (n) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.stroke();
    }
    for (const [i, col] of [
      [board.start, "#3fb950"],
      [board.goal, "#d29922"],
    ] as const) {
      ctx.fillStyle = col;
      ctx.fillRect((i % W) * c, Math.floor(i / W) * c, c, c);
    }
    if (walking) {
      ctx.fillStyle = "#e6edf3";
      ctx.beginPath();
      ctx.arc(
        (me % W) * c + c / 2,
        Math.floor(me / W) * c + c / 2,
        c * 0.4,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  });

  const s = stylex.create({
    canvas: {
      backgroundColor: color["--color-bg"],
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <canvas
    bind:this={canvas}
    tabindex="0"
    onkeydown={onKey}
    aria-label="A grid maze that carves room by room and then runs a solver from start to goal. In walk mode, use the arrow keys."
    style="aspect-ratio: {W} / {H}"
    {...stylex.attrs(ui.canvas, s.canvas)}
  ></canvas>
  <div {...stylex.attrs(ui.strip)}>
    {#each GENS as g (g.id)}
      <Btn pressed={gen === g.id} onclick={() => (gen = g.id)}>{g.label}</Btn>
    {/each}
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    <Btn onclick={() => seed++}>new maze</Btn>
  </div>
  <div {...stylex.attrs(ui.strip)}>
    solve with
    {#each ["bfs", "dijkstra", "a*"] as const as a (a)}
      <Btn pressed={algo === a} onclick={() => (algo = a)}>{a}</Btn>
    {/each}
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    <Btn pressed={walking} onclick={walk}
      >{walking ? "restart walk" : "walk it yourself"}</Btn
    >
    <span {...stylex.attrs(ui.right)}
      ><a href="/lab/paths?maze={gen}:{seed}" {...stylex.attrs(ui.blue)}
        >open in pathfinding ↗</a
      ></span
    >
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span {...stylex.attrs(ui.slider)}>
      carve
      <Slider
        bind:value={k}
        min={0}
        max={edges.length}
        label="passages carved"
      />
    </span>
    {#if walking}
      <span {...stylex.attrs(ui.right)}>
        {#if reached && solved}
          <span {...stylex.attrs(ui.green)}>reached goal</span> ·
          {moves}
          {moves === 1 ? "move" : "moves"} · shortest {solved.path.length - 1}
        {:else}
          {moves}
          {moves === 1 ? "move" : "moves"} · arrow keys to the orange corner
        {/if}
      </span>
    {/if}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span>
      V = {V} rooms · E =
      <span {...stylex.attrs(ui.fg)}>{Math.min(k, edges.length)}</span>/{V - 1}
      passages
    </span>
    <span {...stylex.attrs(ui.right)}>
      {#if solved}
        dead ends <span {...stylex.attrs(ui.fg)}>{deadEnds(edges)}</span> ·
        <span {...stylex.attrs(ui.orange)}>path {solved.path.length}</span> · {algo}
        visited {solved.steps}
      {:else}
        carving…
      {/if}
    </span>
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>
  {GENS.find((g) => g.id === gen)?.note}
</p>

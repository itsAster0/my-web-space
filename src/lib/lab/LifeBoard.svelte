<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { onScreen } from "./onscreen";
  import { neighbours, parseRule, step } from "$lib/life";
  import { color, font } from "$lib/tokens.stylex";
  import Btn from "./Btn.svelte";
  import { patterns } from "./patterns";

  const W = 60;
  const H = 40;
  const NAMES = Object.keys(patterns);
  const RULES = [
    { text: "b3/s23", name: "life" },
    { text: "b36/s23", name: "highlife, has a replicator" },
    { text: "b2/s", name: "seeds, every cell dies each turn" },
    {
      text: "b3678/s34678",
      name: "day & night, symmetric for live and dead cells",
    },
  ];
  const SPEEDS = [2, 6, 12, 24, 60];
  const HISTORY = 100;

  let grid: Uint8Array = $state(new Uint8Array(W * H));
  let start: Uint8Array = new Uint8Array(W * H);
  let history: Uint8Array[] = $state([]);
  let gen = $state(0);
  let running = $state(false);
  let speed = $state(2);
  let ruleIdx = $state(0);
  let wrap = $state(true);
  let pattern = $state("gosper gun");
  let density = $state(0.25);
  let pops: number[] = $state([]);
  let hover: { x: number; y: number } | null = $state(null);
  let help = $state(false);
  let flash = $state("");
  let canvas: HTMLCanvasElement | undefined = $state();
  let paint: 0 | 1 | null = null;

  const rule = $derived(parseRule(RULES[ruleIdx].text));
  const population = $derived(grid.reduce((a, b) => a + b, 0));
  // What the hovered cell will do next turn, in words: the rules, taught one cell at a time.
  const fate = $derived.by(() => {
    if (!hover) return "";
    const { x, y } = hover;
    const n = neighbours(grid, W, H, x, y, wrap);
    const alive = grid[y * W + x] === 1;
    const next = (alive ? rule.survive : rule.born) & (1 << n);
    const verb = alive
      ? next
        ? "survives"
        : n < 2
          ? "dies, too few neighbours"
          : "dies, too many neighbours"
      : next
        ? "is born"
        : "stays empty";
    return `(${x}, ${y}) · ${n} neighbour${n === 1 ? "" : "s"} → ${verb}`;
  });
  const spark = $derived.by(() => {
    if (pops.length < 2) return "";
    const max = Math.max(...pops, 1);
    return pops
      .map((p, i) => `${(i / (pops.length - 1)) * 44},${14 - (p / max) * 12}`)
      .join(" ");
  });

  function say(text: string) {
    flash = text;
    setTimeout(() => flash === text && (flash = ""), 1500);
  }

  function set(next: Uint8Array, resetGen = true) {
    grid = next;
    if (resetGen) {
      gen = 0;
      history = [];
      pops = [];
      start = next;
    }
  }

  function load(name: string) {
    const next = new Uint8Array(W * H);
    const cells = patterns[name].cells;
    const w = Math.max(...cells.map(([x]) => x)) + 1;
    const h = Math.max(...cells.map(([, y]) => y)) + 1;
    // The gun sits top-left so its gliders have room; everything else starts centred.
    const ox = name === "gosper gun" ? 2 : Math.floor((W - w) / 2);
    const oy = name === "gosper gun" ? 2 : Math.floor((H - h) / 2);
    for (const [x, y] of cells) next[(y + oy) * W + x + ox] = 1;
    pattern = name;
    set(next);
  }
  load("gosper gun");

  function tick() {
    history = [...history.slice(-HISTORY + 1), grid];
    grid = step(grid, W, H, rule, wrap);
    gen++;
    pops = [...pops.slice(-47), population];
  }

  function back() {
    if (!history.length) return;
    grid = history[history.length - 1];
    history = history.slice(0, -1);
    gen--;
  }

  function random() {
    set(
      Uint8Array.from({ length: W * H }, () =>
        Math.random() < density ? 1 : 0,
      ),
    );
    pattern = "custom";
  }

  onMount(() => {
    // Start running on open, unless the visitor asked for less motion.
    running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  $effect(() => {
    if (!running || !canvas) return;
    const vis = onScreen(canvas);
    const id = setInterval(
      () => vis.on && !document.hidden && tick(),
      1000 / SPEEDS[speed],
    );
    return () => {
      clearInterval(id);
      vis.stop();
    };
  });

  $effect(() => {
    if (!canvas) return;
    const cell = canvas.clientWidth / W;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(cell * H * dpr);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#161b22";
    for (let x = 0; x <= W; x++) ctx.fillRect(x * cell, 0, 0.5, H * cell);
    for (let y = 0; y <= H; y++) ctx.fillRect(0, y * cell, W * cell, 0.5);
    ctx.fillStyle = "#3fb950";
    for (let i = 0; i < grid.length; i++)
      if (grid[i])
        ctx.fillRect(
          (i % W) * cell + 1,
          Math.floor(i / W) * cell + 1,
          cell - 2,
          cell - 2,
        );
    if (hover) {
      // Outline the 3×3 neighbourhood the rule looks at.
      ctx.strokeStyle = "#4493f8";
      ctx.lineWidth = 1;
      ctx.strokeRect(
        (hover.x - 1) * cell,
        (hover.y - 1) * cell,
        cell * 3,
        cell * 3,
      );
      ctx.strokeStyle = "#e6edf3";
      ctx.strokeRect(hover.x * cell, hover.y * cell, cell, cell);
    }
  });

  function cellAt(e: PointerEvent) {
    const cell = canvas!.clientWidth / W;
    const x = Math.floor(e.offsetX / cell);
    const y = Math.floor(e.offsetY / cell);
    return x >= 0 && y >= 0 && x < W && y < H ? { x, y } : null;
  }

  function onDown(e: PointerEvent) {
    const c = cellAt(e);
    if (!c) return;
    canvas!.setPointerCapture(e.pointerId);
    // The first cell decides whether this drag draws or erases.
    paint = e.button === 2 ? 0 : grid[c.y * W + c.x] ? 0 : 1;
    onMove(e);
  }

  function onMove(e: PointerEvent) {
    const c = cellAt(e);
    hover = c;
    if (paint === null || !c || grid[c.y * W + c.x] === paint) return;
    const next = grid.slice();
    next[c.y * W + c.x] = paint;
    grid = next;
    pattern = "custom";
  }

  function onKey(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const actions: Record<string, () => void> = {
      " ": () => (running = !running),
      p: () => (running = !running),
      n: tick,
      ".": tick,
      b: back,
      ",": back,
      c: () => set(new Uint8Array(W * H)),
      r: random,
      R: () => {
        density = density === 0.15 ? 0.25 : density === 0.25 ? 0.4 : 0.15;
        say(`rand ${Math.round(density * 100)}%`);
      },
      "-": () => (speed = Math.max(0, speed - 1)),
      "+": () => (speed = Math.min(SPEEDS.length - 1, speed + 1)),
      "=": () => (speed = Math.min(SPEEDS.length - 1, speed + 1)),
      w: () => (wrap = !wrap),
      u: () => (ruleIdx = (ruleIdx + 1) % RULES.length),
      "0": () => (set(start), say("rewound")),
      "?": () => (help = !help),
      Escape: () => (help = false),
    };
    const digit = Number(e.key);
    if (digit >= 1 && digit <= NAMES.length)
      actions[e.key] = () => load(NAMES[digit - 1]);
    if (actions[e.key]) {
      e.preventDefault();
      actions[e.key]();
    }
  }

  const s = stylex.create({
    frame: {
      position: "relative",
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: {
        default: color["--color-border"],
        ":focus-within": color["--color-border-strong"],
      },
      backgroundColor: color["--color-bg"],
      outlineStyle: "none",
    },
    canvas: {
      display: "block",
      width: "100%",
      aspectRatio: "60 / 40", // W / H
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
    right: {
      marginLeft: "auto",
      display: "flex",
      alignItems: "center",
      gap: 8,
    },
    dotOn: { color: color["--color-green"] },
    dotOff: { color: color["--color-subtle"] },
    playWidth: { display: "inline-block", minWidth: "6ch", textAlign: "left" },
    select: {
      appearance: "none",
      paddingBlock: 2,
      paddingInline: 6,
      borderRadius: 4,
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: { default: color["--color-fg"], ":hover": color["--color-fg"] },
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
      },
      cursor: "pointer",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
    tag: { color: color["--color-subtle"], paddingInline: 4 },
    changed: { color: color["--color-orange"] },
    fate: { color: color["--color-muted"] },
    flash: { color: color["--color-green"] },
    spark: { width: 44, height: 14, overflow: "visible" },
    overlay: {
      position: "absolute",
      inset: 0,
      display: "grid",
      placeItems: "center",
      borderRadius: 8,
      backgroundColor: "rgba(13, 17, 23, 0.78)",
    },
    card: {
      width: "calc(100% - 16px)",
      maxWidth: 440,
      paddingBlock: 10,
      paddingInline: 14,
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-muted"],
    },
    cardHead: {
      display: "flex",
      justifyContent: "space-between",
      paddingBottom: 6,
      marginBottom: 6,
      borderBottomWidth: 1,
      borderBottomStyle: "solid",
      borderBottomColor: color["--color-border"],
    },
    keys: {
      display: "grid",
      gridTemplateColumns: {
        default: "9ch 1fr",
        "@media (min-width: 460px)": "9ch 1fr 9ch 1fr",
      },
      columnGap: 8,
      rowGap: 3,
    },
    key: { color: color["--color-fg"] },
  });

  const shortcuts = [
    ["space p", "play / pause"],
    ["n  b", "step / back"],
    ["- +", "speed"],
    ["r  R", "random / density"],
    ["c", "clear"],
    ["0", "rewind to start"],
    ["1–8", "load pattern"],
    ["w", "wrap / dead edges"],
    ["u", "next rule"],
    ["drag", "draw / erase"],
  ];
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  tabindex="0"
  role="group"
  aria-label="Game of Life. Press ? for keyboard shortcuts."
  onkeydown={onKey}
  {...stylex.attrs(s.frame)}
>
  <canvas
    bind:this={canvas}
    aria-label="Board. Drag to draw cells, right-drag to erase."
    onpointerdown={onDown}
    onpointermove={onMove}
    onpointerup={() => (paint = null)}
    onpointerleave={() => (hover = paint === null ? null : hover)}
    oncontextmenu={(e) => e.preventDefault()}
    {...stylex.attrs(s.canvas)}
  ></canvas>

  <div {...stylex.attrs(s.strip)}>
    <Btn
      pressed={running}
      label={running ? "pause" : "play"}
      onclick={() => (running = !running)}
    >
      <span {...stylex.attrs(s.playWidth)}
        ><span {...stylex.attrs(running ? s.dotOn : s.dotOff)}
          >{running ? "●" : "○"}</span
        >
        {running ? "pause" : "play"}</span
      >
    </Btn>
    <Btn label="step back" disabled={!history.length} onclick={back}>‹</Btn>
    <Btn label="step forward" onclick={tick}>›</Btn>
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn title="shift+r changes density" onclick={random}>rand</Btn>
    <Btn onclick={() => set(new Uint8Array(W * H))}>clear</Btn>
    <span {...stylex.attrs(s.right)}>
      {#if flash}
        <span role="status" {...stylex.attrs(s.flash)}>{flash}</span>
      {:else if fate}
        <span {...stylex.attrs(s.fate)}>{fate}</span>
      {:else}
        <span>gen {gen} · pop {population}</span>
        <svg viewBox="0 0 44 14" aria-hidden="true" {...stylex.attrs(s.spark)}>
          <polyline
            points={spark}
            fill="none"
            stroke="#6e7681"
            stroke-width="1"
          />
        </svg>
      {/if}
      <Btn
        label="keyboard shortcuts"
        pressed={help}
        onclick={() => (help = !help)}>?</Btn
      >
    </span>
  </div>

  <div {...stylex.attrs(s.strip)}>
    <select
      aria-label="pattern"
      value={pattern}
      onchange={(e) => load(e.currentTarget.value)}
      {...stylex.attrs(s.select)}
    >
      {#if pattern === "custom"}<option value="custom">custom ▾</option>{/if}
      {#each NAMES as name, i (name)}
        <option value={name}>{i + 1} {name} ▾</option>
      {/each}
    </select>
    {#if pattern !== "custom"}<span {...stylex.attrs(s.tag)}
        >{patterns[pattern].tag}</span
      >{/if}
    <span aria-hidden="true" {...stylex.attrs(s.sep)}>·</span>
    <Btn
      title={RULES[ruleIdx].name}
      onclick={() => (ruleIdx = (ruleIdx + 1) % RULES.length)}
    >
      <span {...stylex.attrs(ruleIdx > 0 && s.changed)}
        >{RULES[ruleIdx].text}</span
      >
    </Btn>
    <Btn title="toggle wrap or dead edges" onclick={() => (wrap = !wrap)}>
      <span {...stylex.attrs(!wrap && s.changed)}>{wrap ? "wrap" : "dead"}</span
      >
    </Btn>
    <Btn
      title="click to speed up, shift+click to slow down"
      onclick={(e) =>
        (speed =
          (speed + (e.shiftKey ? SPEEDS.length - 1 : 1)) % SPEEDS.length)}
      >{SPEEDS[speed]}/s</Btn
    >
  </div>

  {#if help}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div onclick={() => (help = false)} {...stylex.attrs(s.overlay)}>
      <div
        role="dialog"
        aria-label="keyboard shortcuts"
        {...stylex.attrs(s.card)}
      >
        <div {...stylex.attrs(s.cardHead)}>
          <span>shortcuts</span><span>esc ×</span>
        </div>
        <div {...stylex.attrs(s.keys)}>
          {#each shortcuts as [k, v] (k)}
            <span {...stylex.attrs(s.key)}>{k}</span><span>{v}</span>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</div>

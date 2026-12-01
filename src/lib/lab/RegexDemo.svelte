<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { solve } from "./challenge";
  import {
    backtrack,
    layout,
    minimalSize,
    parse,
    subset,
    thompson,
    trace,
    type DFA,
    type NFA,
  } from "./regex";
  import { ui } from "./ui";
  import { query, setQuery } from "./url";
  import { color, font } from "$lib/tokens.stylex";

  const PRESETS = [
    { re: "(a|b)*abb", input: "babb" },
    { re: "a(b|c)*d", input: "abcbd" },
    { re: "(ab)*|c+", input: "abab" },
    { re: "(a|b)*a(a|b)(a|b)", input: "babba" },
    { re: "(a|a)*b", input: "aaaaaaaaaaaaaaaa" },
  ];
  let re = $state(PRESETS[0].re);
  let input = $state(PRESETS[0].input);
  let pos = $state(PRESETS[0].input.length);
  let ready = $state(false);

  onMount(() => {
    const q = query();
    if (q.get("re") !== null) re = q.get("re")!;
    if (q.get("s") !== null) input = q.get("s")!;
    pos = input.length;
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready)
      setQuery({
        re: re === PRESETS[0].re ? null : re,
        s: input === PRESETS[0].input ? null : input,
      });
  });
  $effect(() => {
    void input;
    pos = input.length;
  });

  const built = $derived.by(() => {
    try {
      const nfa = thompson(parse(re));
      const dfa = subset(nfa);
      return { nfa, dfa, min: minimalSize(dfa), error: null };
    } catch (e) {
      return { nfa: null, dfa: null, min: 0, error: (e as Error).message };
    }
  });
  const live = $derived(built.nfa ? trace(built.nfa, input.slice(0, pos)) : []);
  let hoverD: number | null = $state(null);
  // The same match done by backtracking, as most regex engines do, against the NFA's work.
  const race = $derived.by(() => {
    if (!built.nfa) return null;
    const bt = backtrack(parse(re), input);
    const nfaWork = trace(built.nfa, input).reduce((n, set) => n + set.size, 0);
    return { ...bt, nfaWork };
  });
  $effect(() => {
    if (race && race.steps >= 100 * race.nfaWork) solve("/lab/regex");
  });
  const now = $derived(live.at(-1) ?? new Set<number>());
  // The DFA state is the NFA's live set, if it is not empty.
  const dfaAt = $derived.by(() => {
    if (!built.dfa) return -1;
    let q = 0;
    for (const c of input.slice(0, pos)) {
      q = built.dfa.trans[q]?.[c] ?? -1;
      if (q < 0) return -1;
    }
    return q;
  });
  const accepted = $derived(
    built.nfa !== null && pos === input.length && now.has(built.nfa.accept),
  );

  type G = {
    n: number;
    start: number;
    accept: (s: number) => boolean;
    edges: { from: number; to: number; label: string }[];
  };
  const nfaG = (nfa: NFA): G => ({
    n: nfa.n,
    start: nfa.start,
    accept: (s) => s === nfa.accept,
    edges: nfa.edges.map((e) => ({
      from: e.from,
      to: e.to,
      label: e.c ?? "ε",
    })),
  });
  const dfaG = (dfa: DFA): G => {
    // One arrow per pair of states, labelled with every symbol that takes it.
    const m = new Map<string, { from: number; to: number; label: string }>();
    dfa.trans.forEach((t, from) =>
      Object.entries(t).forEach(([c, to]) => {
        const k = `${from},${to}`;
        const e = m.get(k);
        if (e) e.label += "," + c;
        else m.set(k, { from, to, label: c });
      }),
    );
    return {
      n: dfa.sets.length,
      start: 0,
      accept: (s) => dfa.accept[s],
      edges: [...m.values()],
    };
  };

  const COL = 46;
  const ROW = 34;
  function place(g: G) {
    const L = layout(g.n, g.start, g.edges);
    const per = new Array<number>(L.cols).fill(0);
    L.depth.forEach((d) => d >= 0 && per[d]++);
    const pt = (s: number) => ({
      x: 22 + L.depth[s] * COL,
      y: (L.rows * ROW) / 2 + (L.row[s] - (per[L.depth[s]] - 1) / 2) * ROW + 14,
    });
    return { pt, w: 44 + (L.cols - 1) * COL, h: L.rows * ROW + 28 };
  }
  function path(
    a: { x: number; y: number },
    b: { x: number; y: number },
    self: boolean,
  ) {
    if (self)
      return {
        d: `M${a.x - 5},${a.y - 9} C${a.x - 14},${a.y - 30} ${a.x + 14},${a.y - 30} ${a.x + 5},${a.y - 9}`,
        lx: a.x,
        ly: a.y - 26,
      };
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Neighbours get a straight arrow; longer or backward hops bend away to stay readable.
    const bend = dx > 0 && dx <= COL + 1 ? 0 : dx <= 0 ? 0.5 * len : 0.22 * len;
    const cx = mx + (dy / len) * bend;
    const cy = my - (dx / len) * bend;
    // Stop short of the circles at both ends.
    const ux = (x: number, y: number, tx: number, ty: number, r: number) => {
      const l = Math.hypot(tx - x, ty - y) || 1;
      return [x + ((tx - x) / l) * r, y + ((ty - y) / l) * r];
    };
    const [sx, sy] = ux(a.x, a.y, cx, cy, 10);
    const [ex, ey] = ux(b.x, b.y, cx, cy, 11);
    return {
      d: `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`,
      lx: (sx + 2 * cx + ex) / 4,
      ly: (sy + 2 * cy + ey) / 4 - 3,
    };
  }

  const s = stylex.create({
    row: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      paddingBlock: 6,
      paddingInline: 8,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    first: { borderTopWidth: 0 },
    label: {
      width: "5.5ch",
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      color: color["--color-subtle"],
    },
    graph: {
      overflowX: "auto",
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    head: {
      paddingTop: 6,
      paddingInline: 8,
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      color: color["--color-subtle"],
    },
    svg: { display: "block", marginInline: "auto" },
    tape: {
      display: "flex",
      gap: 2,
      fontFamily: font["--font-mono"],
      fontSize: "0.875rem",
    },
    cell: {
      width: "1.4ch",
      textAlign: "center",
      color: color["--color-subtle"],
    },
    read: { color: color["--color-fg"] },
    head2: {
      color: color["--color-orange"],
      borderBottomWidth: 2,
      borderBottomStyle: "solid",
      borderBottomColor: color["--color-orange"],
    },
    error: { color: color["--color-code"] },
  });
</script>

{#snippet graph(
  g: G,
  active: (s: number) => boolean,
  title: string,
  id: string,
  onhover?: (s: number | null) => void,
)}
  {@const P = place(g)}
  <div {...stylex.attrs(s.graph)}>
    <div {...stylex.attrs(s.head)}>{title}</div>
    <svg
      width={P.w}
      height={P.h}
      viewBox="0 0 {P.w} {P.h}"
      role="img"
      aria-label={title}
      {...stylex.attrs(s.svg)}
    >
      <defs>
        <marker
          {id}
          viewBox="0 0 6 6"
          refX="5"
          refY="3"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L6,3 L0,6 z" fill="#6e7681" />
        </marker>
      </defs>
      {#each g.edges as e, i (i)}
        {@const p = path(P.pt(e.from), P.pt(e.to), e.from === e.to)}
        <path
          d={p.d}
          fill="none"
          stroke="#30363d"
          stroke-width="1"
          marker-end="url(#{id})"
        />
        <text
          x={p.lx}
          y={p.ly}
          text-anchor="middle"
          font-size="9"
          font-family="monospace"
          fill={e.label === "ε" ? "#6e7681" : "#e6edf3"}>{e.label}</text
        >
      {/each}
      {#each Array.from({ length: g.n }, (_, i) => i) as st (st)}
        {@const p = P.pt(st)}
        <circle
          cx={p.x}
          cy={p.y}
          r="9"
          fill={active(st) ? "#4493f8" : "#161b22"}
          stroke={active(st) ? "#79c0ff" : "#30363d"}
          role="presentation"
          onpointerenter={() => onhover?.(st)}
          onpointerleave={() => onhover?.(null)}
        />
        {#if g.accept(st)}<circle
            cx={p.x}
            cy={p.y}
            r="6.5"
            fill="none"
            stroke={active(st) ? "#0d1117" : "#6e7681"}
          />{/if}
        {#if st === g.start}<path
            d="M{p.x - 20},{p.y} L{p.x - 11},{p.y}"
            stroke="#3fb950"
            marker-end="url(#{id})"
          />{/if}
        <text
          x={p.x}
          y={p.y + 3}
          text-anchor="middle"
          font-size="8"
          font-family="monospace"
          fill={active(st) ? "#0d1117" : "#9198a1"}>{st}</text
        >
      {/each}
    </svg>
  </div>
{/snippet}

<div {...stylex.attrs(ui.frame)}>
  <div {...stylex.attrs(s.row, s.first)}>
    <span {...stylex.attrs(s.label)}>regex</span>
    <input
      bind:value={re}
      aria-label="regular expression"
      spellcheck="false"
      autocomplete="off"
      {...stylex.attrs(ui.input)}
    />
  </div>
  <div {...stylex.attrs(s.row)}>
    <span {...stylex.attrs(s.label)}>input</span>
    <input
      bind:value={input}
      aria-label="string to match"
      spellcheck="false"
      autocomplete="off"
      {...stylex.attrs(ui.input)}
    />
  </div>
  <div {...stylex.attrs(ui.strip)}>
    {#each PRESETS as p (p.re)}
      <Btn
        pressed={re === p.re}
        onclick={() => {
          re = p.re;
          input = p.input;
        }}>{p.re}</Btn
      >
    {/each}
  </div>
  {#if built.error}
    <div {...stylex.attrs(ui.strip, s.error)}>parse error: {built.error}</div>
  {:else if built.nfa && built.dfa}
    {@const nfa = built.nfa}
    {@render graph(
      nfaG(nfa),
      (st) =>
        hoverD !== null && built.dfa
          ? built.dfa.sets[hoverD].includes(st)
          : now.has(st),
      hoverD !== null
        ? `thompson NFA · DFA state ${hoverD} = {${built.dfa?.sets[hoverD].join(", ")}}`
        : `thompson NFA · ${nfa.n} states · active {${[...now].sort((a, b) => a - b).join(", ")}}`,
      "arrow-nfa",
    )}
    {@render graph(
      dfaG(built.dfa),
      (st) => (hoverD !== null ? st === hoverD : st === dfaAt),
      `subset DFA · ${built.dfa.sets.length} states, minimal ${built.min} · hover a state to highlight its NFA set`,
      "arrow-dfa",
      (st) => (hoverD = st),
    )}
    {#if race}
      <div {...stylex.attrs(ui.strip)}>
        <span
          >backtracking <span
            {...stylex.attrs(race.steps >= 100 * race.nfaWork ? ui.red : ui.fg)}
            >{race.steps.toLocaleString("en")}{race.capped ? "+" : ""}</span
          >
          {race.steps === 1 ? "step" : "steps"}</span
        >
        <span {...stylex.attrs(ui.right)}
          >NFA <span {...stylex.attrs(ui.green)}
            >{race.nfaWork.toLocaleString("en")}</span
          >
          state visits · ×{(race.steps / Math.max(1, race.nfaWork)).toFixed(
            0,
          )}</span
        >
      </div>
    {/if}
    <div {...stylex.attrs(ui.strip)}>
      <span {...stylex.attrs(s.tape)} aria-label="input read so far">
        {#each input as c, i (i)}
          <span
            {...stylex.attrs(
              s.cell,
              i < pos && s.read,
              i === pos - 1 && s.head2,
            )}>{c}</span
          >
        {/each}
      </span>
      <span {...stylex.attrs(ui.slider)}>
        <Slider
          bind:value={pos}
          min={0}
          max={Math.max(1, input.length)}
          label="characters read"
        />
      </span>
      <span {...stylex.attrs(ui.right)}>
        {#if pos < input.length}
          read {pos}/{input.length}
        {:else if accepted}
          <span {...stylex.attrs(ui.green)}>accept</span>
        {:else}
          <span {...stylex.attrs(ui.red)}>reject</span>
        {/if}
      </span>
    </div>
  {/if}
</div>

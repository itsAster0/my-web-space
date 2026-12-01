<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import { solve } from "./challenge";
  import { query, setQuery } from "./url";
  import { huffman, type HNode } from "./huffman";
  import { ui } from "./ui";
  import { color, font } from "$lib/tokens.stylex";

  const PRESETS = [
    "abracadabra",
    "she sells sea shells by the sea shore",
    "aaaaaaab",
    "abcdefgh",
    "mississippi river",
  ];
  let text = $state(PRESETS[1]);
  let hover: string | null = $state(null);

  // ?t=… opens with that text (the command palette and text selection link here).
  let ready = $state(false);
  onMount(() => {
    const t = query().get("t");
    if (t) text = t.slice(0, 2000);
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready) setQuery({ t: text === PRESETS[1] ? null : text });
  });

  const h = $derived(huffman(text));
  $effect(() => {
    if (h.freq.size >= 2 && Math.abs(h.avg - h.entropy) < 1e-9)
      solve("/lab/huffman");
  });
  // The first characters as they go over the wire, one code after another.
  const stream = $derived(
    [...text].slice(0, 48).map((c) => ({ c, code: h.codes.get(c) ?? "" })),
  );
  const show = (c: string) => (c === " " ? "␣" : c === "\n" ? "↵" : c);
  const rows = $derived(
    [...h.freq]
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .map(([sym, n]) => ({ sym, n, p: n / h.total, code: h.codes.get(sym)! })),
  );

  // Leaves left to right in tree order; each parent sits above the middle of its children.
  type P = { x: number; y: number; code: string; n: HNode; kids: P[] };
  const tree = $derived.by(() => {
    let leaf = 0;
    let depth = 0;
    const place = (n: HNode, code: string, y: number): P => {
      depth = Math.max(depth, y);
      if (n.sym !== undefined) return { x: leaf++, y, code, n, kids: [] };
      const kids = [
        place(n.l!, code + "0", y + 1),
        place(n.r!, code + "1", y + 1),
      ];
      return { x: (kids[0].x + kids[1].x) / 2, y, code, n, kids };
    };
    const root = h.root ? place(h.root, "", 0) : null;
    const all: P[] = [];
    const walk = (p: P) => (all.push(p), p.kids.forEach(walk));
    if (root) walk(root);
    return { all, leaves: leaf, depth };
  });
  const DX = 30;
  const DY = 40;
  const on = (code: string) =>
    hover !== null && h.codes.get(hover)!.startsWith(code);

  const s = stylex.create({
    text: {
      display: "block",
      width: "100%",
      minHeight: 64,
      padding: 10,
      backgroundColor: color["--color-card"],
      color: color["--color-fg"],
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      resize: "vertical",
      outlineStyle: "none",
    },
    tree: {
      display: "block",
      width: "100%",
      maxHeight: 280,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    table: {
      width: "100%",
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      fontVariantNumeric: "tabular-nums",
      color: color["--color-muted"],
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    scroll: { maxHeight: 220, overflowY: "auto" },
    th: {
      paddingBlock: 4,
      paddingInline: 8,
      textAlign: "left",
      fontWeight: 400,
      color: color["--color-subtle"],
    },
    td: { paddingBlock: 2, paddingInline: 8 },
    rowOn: {
      backgroundColor: color["--color-card"],
      color: color["--color-fg"],
    },
    code: { color: color["--color-orange"], letterSpacing: "0.05em" },
    stream: {
      display: "flex",
      flexWrap: "wrap",
      rowGap: 2,
      paddingBlock: 8,
      paddingInline: 10,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.75rem",
      letterSpacing: "0.04em",
      wordBreak: "break-all",
    },
    bits: { color: color["--color-fg"], paddingInline: 1, borderRadius: 2 },
    bitsAlt: { color: color["--color-subtle"] },
    bitsOn: {
      color: color["--color-bg"],
      backgroundColor: color["--color-orange"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <textarea
    bind:value={text}
    aria-label="text to compress"
    spellcheck="false"
    {...stylex.attrs(s.text)}
  ></textarea>
  <div {...stylex.attrs(ui.strip)}>
    {#each PRESETS as p (p)}
      <Btn pressed={text === p} onclick={() => (text = p)}
        >{p.length > 14 ? p.slice(0, 12) + "…" : p}</Btn
      >
    {/each}
  </div>
  {#if tree.all.length > 1}
    <svg
      viewBox="{-DX / 2} {-14} {Math.max(1, tree.leaves) * DX} {tree.depth *
        DY +
        34}"
      role="img"
      aria-label="Huffman binary tree where left edges represent 0 and right edges represent 1."
      {...stylex.attrs(s.tree)}
    >
      {#each tree.all as p (p.code)}
        {#each p.kids as k, b (k.code)}
          <line
            x1={p.x * DX}
            y1={p.y * DY}
            x2={k.x * DX}
            y2={k.y * DY}
            stroke={on(k.code) ? "#d29922" : "#30363d"}
            stroke-width="1.2"
          />
          <text
            x={((p.x + k.x) * DX) / 2 + (b ? 5 : -9)}
            y={((p.y + k.y) * DY) / 2}
            font-size="9"
            fill="#6e7681"
            font-family="monospace">{b}</text
          >
        {/each}
      {/each}
      {#each tree.all as p (p.code)}
        {@const leaf = p.n.sym !== undefined}
        <circle
          cx={p.x * DX}
          cy={p.y * DY}
          r={leaf ? 10 : 4}
          fill={leaf ? "#161b22" : on(p.code) ? "#d29922" : "#30363d"}
          stroke={on(p.code) ? "#d29922" : leaf ? "#30363d" : "none"}
        />
        {#if leaf}
          <text
            x={p.x * DX}
            y={p.y * DY + 4}
            text-anchor="middle"
            font-size="11"
            fill="#e6edf3"
            font-family="monospace">{show(p.n.sym!)}</text
          >
        {/if}
      {/each}
    </svg>
  {/if}
  <div {...stylex.attrs(s.scroll)}>
    <table {...stylex.attrs(s.table)}>
      <thead>
        <tr>
          <th {...stylex.attrs(s.th)}>sym</th>
          <th {...stylex.attrs(s.th)}>count</th>
          <th {...stylex.attrs(s.th)}>p</th>
          <th {...stylex.attrs(s.th)}>−log₂ p</th>
          <th {...stylex.attrs(s.th)}>code</th>
        </tr>
      </thead>
      <tbody>
        {#each rows as r (r.sym)}
          <tr
            tabindex="0"
            onpointerenter={() => (hover = r.sym)}
            onpointerleave={() => (hover = null)}
            onfocus={() => (hover = r.sym)}
            onblur={() => (hover = null)}
            {...stylex.attrs(hover === r.sym && s.rowOn)}
          >
            <td {...stylex.attrs(s.td)}>{show(r.sym)}</td>
            <td {...stylex.attrs(s.td)}>{r.n}</td>
            <td {...stylex.attrs(s.td)}>{r.p.toFixed(3)}</td>
            <td {...stylex.attrs(s.td)}>{(-Math.log2(r.p)).toFixed(2)}</td>
            <td {...stylex.attrs(s.td, s.code)}>{r.code}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if stream.length}
    <div aria-label="the encoded bits" {...stylex.attrs(s.stream)}>
      {#each stream as b, i (i)}
        <span
          role="presentation"
          title={show(b.c)}
          onpointerenter={() => (hover = b.c)}
          onpointerleave={() => (hover = null)}
          {...stylex.attrs(
            s.bits,
            i % 2 === 1 && s.bitsAlt,
            hover === b.c && s.bitsOn,
          )}>{b.code}</span
        >
      {/each}
      {#if [...text].length > 48}<span {...stylex.attrs(s.bitsAlt)}>…</span
        >{/if}
    </div>
  {/if}
  <div {...stylex.attrs(ui.strip)}>
    <span
      >H = <span {...stylex.attrs(ui.fg)}>{h.entropy.toFixed(3)}</span> · L̄ =
      <span {...stylex.attrs(ui.orange)}>{h.avg.toFixed(3)}</span> bits/sym</span
    >
    <span {...stylex.attrs(ui.right)}>
      {h.bits} bits vs {8 * h.total} ASCII, {h.total
        ? ((100 * h.bits) / (8 * h.total)).toFixed(0)
        : 0}%
    </span>
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>
  {#if h.total}
    Shannon's bound holds: {h.entropy.toFixed(3)} ≤ {h.avg.toFixed(3)} &lt;
    {(h.entropy + 1).toFixed(3)}.{h.avg - h.entropy < 1e-9
      ? " Equality holds because every probability is a power of ½."
      : ""}
  {:else}
    Enter text above to build a Huffman tree.
  {/if}
</p>

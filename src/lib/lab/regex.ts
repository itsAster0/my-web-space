// Regular expressions → Thompson NFA → DFA by subset construction.
type Ast =
  | { t: "chr"; c: string }
  | { t: "eps" }
  | { t: "cat" | "alt"; a: Ast; b: Ast }
  | { t: "star" | "plus" | "opt"; a: Ast };

/** Supports literals, `\x` escapes, `|`, `*`, `+`, `?` and parentheses. Throws on bad input. */
export function parse(src: string): Ast {
  let i = 0;
  const alt = (): Ast => {
    let a = cat();
    while (src[i] === "|") {
      i++;
      a = { t: "alt", a, b: cat() };
    }
    return a;
  };
  const cat = (): Ast => {
    let a: Ast | null = null;
    while (i < src.length && src[i] !== "|" && src[i] !== ")") {
      const b = rep();
      a = a ? { t: "cat", a, b } : b;
    }
    return a ?? { t: "eps" };
  };
  const rep = (): Ast => {
    let a = atom();
    for (;;) {
      const op = { "*": "star", "+": "plus", "?": "opt" }[src[i]] as
        | "star"
        | "plus"
        | "opt"
        | undefined;
      if (!op) return a;
      i++;
      a = { t: op, a };
    }
  };
  const atom = (): Ast => {
    const c = src[i++];
    if (c === "(") {
      const a = alt();
      if (src[i++] !== ")") throw new Error(`missing ) at ${i - 1}`);
      return a;
    }
    if ("*+?".includes(c)) throw new Error(`nothing to repeat at ${i - 1}`);
    if (c === "\\") {
      if (i >= src.length) throw new Error("trailing \\");
      return { t: "chr", c: src[i++] };
    }
    return { t: "chr", c };
  };
  const ast = alt();
  if (i < src.length) throw new Error(`unmatched ) at ${i}`);
  return ast;
}

export type Edge = { from: number; to: number; c: string | null };
export type NFA = { n: number; start: number; accept: number; edges: Edge[] };

/** Thompson's construction: two states per piece, joined by ε-moves. */
export function thompson(ast: Ast): NFA {
  const edges: Edge[] = [];
  let n = 0;
  const e = (from: number, to: number, c: string | null = null) =>
    edges.push({ from, to, c });
  const build = (x: Ast): [number, number] => {
    if (x.t === "cat") {
      const [s1, e1] = build(x.a);
      const [s2, e2] = build(x.b);
      e(e1, s2);
      return [s1, e2];
    }
    const s = n++;
    if (x.t === "chr" || x.t === "eps") {
      const f = n++;
      e(s, f, x.t === "chr" ? x.c : null);
      return [s, f];
    }
    const [s1, e1] = build(x.a);
    let s2 = -1;
    let e2 = -1;
    if (x.t === "alt") [s2, e2] = build(x.b);
    const f = n++;
    e(s, s1);
    e(e1, f);
    if (x.t === "alt") {
      e(s, s2);
      e(e2, f);
    }
    if (x.t === "star" || x.t === "opt") e(s, f); // skip it
    if (x.t === "star" || x.t === "plus") e(e1, s1); // go round again
    return [s, f];
  };
  const [start, accept] = build(ast);
  return { n, start, accept, edges };
}

/** Every state reachable from `set` by ε-moves alone. */
export function closure(nfa: NFA, set: Iterable<number>): Set<number> {
  const out = new Set(set);
  const stack = [...out];
  while (stack.length) {
    const s = stack.pop()!;
    for (const ed of nfa.edges)
      if (ed.from === s && ed.c === null && !out.has(ed.to)) {
        out.add(ed.to);
        stack.push(ed.to);
      }
  }
  return out;
}

export function move(nfa: NFA, set: Set<number>, c: string): Set<number> {
  const out = new Set<number>();
  for (const ed of nfa.edges)
    if (ed.c === c && set.has(ed.from)) out.add(ed.to);
  return closure(nfa, out);
}

/** The NFA's live states after each prefix of `input`, starting with the empty prefix. */
export function trace(nfa: NFA, input: string): Set<number>[] {
  const out = [closure(nfa, [nfa.start])];
  for (const c of input) out.push(move(nfa, out[out.length - 1], c));
  return out;
}

export type DFA = {
  sets: number[][];
  trans: Record<string, number>[];
  accept: boolean[];
};

/**
 * Subset construction: each DFA state is a set of NFA states. Missing moves mean reject.
 * Throws past `max` states, since the DFA can be exponentially larger than the NFA.
 */
export function subset(nfa: NFA, max = 400): DFA {
  const alphabet = [
    ...new Set(nfa.edges.flatMap((e) => (e.c === null ? [] : [e.c]))),
  ].sort();
  const key = (s: Set<number>) => [...s].sort((a, b) => a - b).join(",");
  const start = closure(nfa, [nfa.start]);
  const index = new Map([[key(start), 0]]);
  const sets = [start];
  const trans: Record<string, number>[] = [];
  for (let i = 0; i < sets.length; i++) {
    trans[i] = {};
    for (const c of alphabet) {
      const next = move(nfa, sets[i], c);
      if (!next.size) continue;
      const k = key(next);
      if (!index.has(k)) {
        if (sets.length >= max)
          throw new Error(`the DFA needs more than ${max} states`);
        index.set(k, sets.length);
        sets.push(next);
      }
      trans[i][c] = index.get(k)!;
    }
  }
  return {
    sets: sets.map((s) => [...s].sort((a, b) => a - b)),
    trans,
    accept: sets.map((s) => s.has(nfa.accept)),
  };
}

/** States in the smallest equivalent DFA (Moore's partition refinement), not counting a dead state. */
export function minimalSize(dfa: DFA): number {
  const n = dfa.sets.length;
  const alphabet = [...new Set(dfa.trans.flatMap((t) => Object.keys(t)))];
  // Index n is the implicit dead state that every missing move goes to.
  const go = (s: number, c: string) => (s === n ? n : (dfa.trans[s][c] ?? n));
  let cls = [...dfa.accept.map(Number), 0];
  for (;;) {
    const sig = cls.map((k, s) =>
      [k, ...alphabet.map((c) => cls[go(s, c)])].join(),
    );
    const ids = new Map<string, number>();
    const next = sig.map(
      (g) => ids.get(g) ?? (ids.set(g, ids.size), ids.size - 1),
    );
    if (ids.size === new Set(cls).size) return ids.size - 1;
    cls = next;
  }
}

/** Columns by breadth-first distance from the start, for drawing a state graph left to right. */
export function layout(
  n: number,
  start: number,
  edges: { from: number; to: number }[],
) {
  const depth = new Array<number>(n).fill(-1);
  depth[start] = 0;
  const queue = [start];
  while (queue.length) {
    const s = queue.shift()!;
    for (const e of edges)
      if (e.from === s && depth[e.to] < 0) {
        depth[e.to] = depth[s] + 1;
        queue.push(e.to);
      }
  }
  const cols = Math.max(...depth) + 1;
  const row = new Array<number>(n).fill(0);
  const filled = new Array<number>(cols).fill(0);
  for (let s = 0; s < n; s++) if (depth[s] >= 0) row[s] = filled[depth[s]]++;
  return { depth, row, cols, rows: Math.max(...filled) };
}

const CAPPED = Symbol("capped");

/**
 * Match the way backtracking engines (Perl, PCRE, JavaScript) do: try each choice in turn
 * and back up on failure. Counts steps, stopping at `cap`. Patterns like (a|a)*b take
 * exponential time this way, while the NFA simulation stays linear in the input.
 */
export function backtrack(ast: Ast, s: string, cap = 1_000_000) {
  let steps = 0;
  const m = (x: Ast, i: number, k: (j: number) => boolean): boolean => {
    if (++steps > cap) throw CAPPED;
    switch (x.t) {
      case "chr":
        return s[i] === x.c && k(i + 1);
      case "eps":
        return k(i);
      case "cat":
        return m(x.a, i, (j) => m(x.b, j, k));
      case "alt":
        return m(x.a, i, k) || m(x.b, i, k);
      case "star":
        // Greedy: one more round first (only if it consumed something), else stop here.
        return m(x.a, i, (j) => j > i && m(x, j, k)) || k(i);
      case "plus":
        return m(x.a, i, (j) => m({ t: "star", a: x.a }, j, k));
      case "opt":
        return m(x.a, i, k) || k(i);
    }
  };
  try {
    return { match: m(ast, 0, (j) => j === s.length), steps, capped: false };
  } catch (e) {
    if (e === CAPPED) return { match: false, steps: cap, capped: true };
    throw e;
  }
}

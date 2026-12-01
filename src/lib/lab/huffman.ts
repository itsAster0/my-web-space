export type HNode = { w: number; sym?: string; l?: HNode; r?: HNode };

/** Huffman codes for the characters of `text`: frequent characters get short codes. */
export function huffman(text: string) {
  const freq = new Map<string, number>();
  for (const ch of text) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  // Ties break on creation order, so the same text always gives the same tree.
  let id = 0;
  type Item = { n: HNode; id: number };
  const q: Item[] = [...freq].map(([sym, w]) => ({ n: { w, sym }, id: id++ }));
  // shortcut: re-sorts each round, O(k² log k); fine for the few dozen symbols typed here.
  while (q.length > 1) {
    q.sort((a, b) => a.n.w - b.n.w || a.id - b.id);
    const [a, b] = q.splice(0, 2);
    q.push({ n: { w: a.n.w + b.n.w, l: a.n, r: b.n }, id: id++ });
  }
  const root = q[0]?.n ?? null;
  const codes = new Map<string, string>();
  const walk = (n: HNode, code: string) => {
    if (n.sym !== undefined)
      codes.set(n.sym, code || "0"); // one symbol still needs one bit
    else {
      walk(n.l!, code + "0");
      walk(n.r!, code + "1");
    }
  };
  if (root) walk(root, "");
  const total = [...text].length;
  let entropy = 0;
  let bits = 0;
  for (const [sym, w] of freq) {
    const p = w / total;
    entropy -= p * Math.log2(p);
    bits += w * codes.get(sym)!.length;
  }
  return {
    root,
    codes,
    freq,
    total,
    entropy,
    bits,
    avg: total ? bits / total : 0,
  };
}

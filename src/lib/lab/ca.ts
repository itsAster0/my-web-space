/** One generation of elementary automaton `rule` (Wolfram code 0–255) on a ring of cells. */
export function caStep(row: Uint8Array, rule: number): Uint8Array {
  const n = row.length;
  const next = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    // The three cells above read as a 3-bit number k; bit k of the rule is the new cell.
    const k = (row[(i - 1 + n) % n] << 2) | (row[i] << 1) | row[(i + 1) % n];
    next[i] = (rule >> k) & 1;
  }
  return next;
}

/** `gens` rows, the first being `row`. */
export function spacetime(row: Uint8Array, rule: number, gens: number) {
  const rows = [row];
  for (let t = 1; t < gens; t++) rows.push(caStep(rows[t - 1], rule));
  return rows;
}

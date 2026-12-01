/**
 * Fuzzy search for list pages (/lab, /blogs, /reading) and the command palette.
 *
 * - Multi-word queries split on whitespace; every token must match (fzf-style).
 * - Optimal subsequence alignment rewards prefix, word-boundary, and consecutive runs.
 * - Falls back to Damerau-Levenshtein typo tolerance against words for tokens >= 4 chars.
 */

export type WeightedField<T> = {
  value: (item: T) => string;
  weight?: number;
};

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const SEP = /[\s/._:#\-–—·,()]/;

/** Damerau-Levenshtein distance, returning `max + 1` as soon as it cannot fit. */
function editDistance(a: string, b: string, max: number): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > max) return max + 1;

  const dp = Array.from({ length: m + 1 }, () => new Int16Array(n + 1));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    let rowMin = max + 1;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d = Math.min(d, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > max) return max + 1;
  }
  return dp[m][n];
}

/** Optimal subsequence alignment score (> 0), or -Infinity if not a subsequence. */
function subsequenceScore(raw: string, hay: string, tok: string): number {
  const m = tok.length;
  const n = hay.length;
  if (m === 0) return 0;
  if (m > n) return -Infinity;

  // Quick existence check before allocating DP buffers.
  let p = 0;
  for (let j = 0; j < n && p < m; j++) {
    if (hay[j] === tok[p]) p++;
  }
  if (p < m) return -Infinity;

  const boundary = new Uint8Array(n);
  for (let j = 0; j < n; j++) {
    if (j === 0 || SEP.test(hay[j - 1])) boundary[j] = 1;
    else if (
      j < raw.length &&
      /[a-z]/.test(raw[j - 1]) &&
      /[A-Z]/.test(raw[j])
    ) {
      boundary[j] = 1;
    }
  }

  const NEG = -1e9;
  let prevDiag = new Float64Array(n).fill(NEG);
  let prevBest = new Float64Array(n).fill(NEG);

  for (let i = 0; i < m; i++) {
    const curDiag = new Float64Array(n).fill(NEG);
    const curBest = new Float64Array(n).fill(NEG);
    const ch = tok[i];

    for (let j = i; j < n; j++) {
      const carry = j > 0 ? curBest[j - 1] : NEG;
      if (hay[j] === ch) {
        const b = j === 0 ? 24 : boundary[j] ? 16 : 0;
        let score: number;
        if (i === 0) {
          // Slight penalty for starting further into the string.
          score = 10 + b - j * 0.25;
        } else {
          const fromGap = prevBest[j - 1] + 10 + b - 0.5;
          const fromRun = prevDiag[j - 1] + 10 + 14 + b;
          score = Math.max(fromGap, fromRun);
        }
        curDiag[j] = score;
        curBest[j] = Math.max(carry, score);
      } else {
        curBest[j] = carry;
      }
    }
    prevDiag = curDiag;
    prevBest = curBest;
  }

  const best = prevBest[n - 1];
  if (best <= NEG / 2) return -Infinity;
  // Prefer tighter targets slightly on ties; keep subsequence scores strictly > 0.
  return Math.max(1, best - n * 0.03);
}

/** Typo-tolerant fallback against words (returns negative score > -Infinity, below subsequence matches). */
function typoScore(hay: string, tok: string): number {
  if (tok.length < 4) return -Infinity;
  const maxDist = tok.length >= 7 ? 2 : 1;
  const words = hay.match(/[a-z0-9]+/g);
  if (!words) return -Infinity;

  let best = -Infinity;
  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi];
    if (w.length < 3) continue;
    // Check both whole word and same-length prefix so partial typos like "mandelbo" match "mandelbrot".
    let d = editDistance(tok, w, maxDist);
    if (d > maxDist && w.length > tok.length) {
      d = Math.min(
        d,
        editDistance(tok, w.slice(0, tok.length), maxDist),
        editDistance(tok, w.slice(0, tok.length + 1), maxDist),
      );
    }
    if (d <= maxDist) {
      const score = -100 - d * 40 - wi * 2;
      if (score > best) best = score;
    }
  }
  return best;
}

/** Scores a single query token against one text field. Higher is better; -Infinity means no match. */
export function scoreToken(text: string, token: string): number {
  const tok = fold(token);
  if (!tok) return 0;
  const hay = fold(text);
  const sub = subsequenceScore(text, hay, tok);
  if (sub > -Infinity) return sub;
  return typoScore(hay, tok);
}

/** Scores a (possibly multi-word) query against a single string. Higher is better; -Infinity on miss. */
export function fuzzyScore(text: string, query: string): number {
  const tokens = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return 0;
  const hay = fold(text);
  let total = 0;
  for (const tok of tokens) {
    let s = subsequenceScore(text, hay, tok);
    if (s === -Infinity) s = typoScore(hay, tok);
    if (s === -Infinity) return -Infinity;
    total += s;
  }
  return total;
}

/**
 * Filters and ranks `items` against `query` across weighted fields.
 * Every whitespace-separated token must match at least one field.
 */
export function fuzzyFilter<T>(
  items: readonly T[],
  query: string,
  fields: readonly WeightedField<T>[],
): T[] {
  const tokens = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [...items];

  const scored: { item: T; score: number; index: number }[] = [];

  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const prepared = fields.map((f) => {
      const raw = f.value(item) ?? "";
      return { raw, hay: fold(raw), weight: f.weight ?? 1 };
    });

    let total = 0;
    let ok = true;
    for (const tok of tokens) {
      let best = -Infinity;
      for (const f of prepared) {
        let s = subsequenceScore(f.raw, f.hay, tok);
        if (s === -Infinity) s = typoScore(f.hay, tok);
        if (s === -Infinity) continue;
        const weighted = s >= 0 ? s * f.weight : s / f.weight;
        if (weighted > best) best = weighted;
      }
      if (best === -Infinity) {
        ok = false;
        break;
      }
      total += best;
    }

    if (ok) scored.push({ item, score: total, index });
  }

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((r) => r.item);
}

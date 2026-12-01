// Arithmetic in IEEE doubles, for the command palette and the float note.
const FN: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  floor: Math.floor,
  ceil: Math.ceil,
};
const CONST: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  tau: 2 * Math.PI,
  e: Math.E,
  infinity: Infinity,
  nan: NaN,
};

/** Evaluate `+ - * / % ^`, parentheses, constants and a few functions. Null if it does not parse. */
export function calc(text: string): number | null {
  const toks: string[] = [];
  const re =
    /\s*(?:((?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)|([a-zπ][a-z0-9]*)|(\*\*|[-+*/%^()]))/giy;
  let m: RegExpExecArray | null;
  while (re.lastIndex < text.length && (m = re.exec(text)))
    toks.push(m[0].trim());
  if (re.lastIndex < text.trimEnd().length || !toks.length) return null;

  let i = 0;
  const peek = () => toks[i];
  const fail = () => {
    throw 0;
  };
  // expr := term (± term)*, term := unary (*/% unary)*, unary := ±unary | power, power := atom (^ unary)?
  const expr = (): number => {
    let v = term();
    while (peek() === "+" || peek() === "-")
      v = toks[i++] === "+" ? v + term() : v - term();
    return v;
  };
  const term = (): number => {
    let v = unary();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = toks[i++];
      const r = unary();
      v = op === "*" ? v * r : op === "/" ? v / r : v % r;
    }
    return v;
  };
  const unary = (): number => {
    if (peek() === "-") return (i++, -unary());
    if (peek() === "+") return (i++, unary());
    return power();
  };
  const power = (): number => {
    const b = atom();
    if (peek() === "^" || peek() === "**") return (i++, b ** unary());
    return b;
  };
  const atom = (): number => {
    const t = toks[i++] ?? fail();
    if (t === "(") {
      const v = expr();
      if (toks[i++] !== ")") fail();
      return v;
    }
    if (/^[\d.]/.test(t)) return Number(t);
    const name = t.toLowerCase();
    if (name in CONST) return CONST[name];
    if (name in FN && toks[i] === "(") return FN[name](atom());
    return fail();
  };
  try {
    const v = expr();
    return i === toks.length ? v : null;
  } catch {
    return null;
  }
}

/** The 64 bits of an IEEE 754 double, sign bit first. */
export function toBits(x: number): number[] {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const bits: number[] = [];
  for (let i = 0; i < 8; i++)
    for (let b = 7; b >= 0; b--) bits.push((view.getUint8(i) >> b) & 1);
  return bits;
}

export function fromBits(bits: number[]): number {
  const view = new DataView(new ArrayBuffer(8));
  for (let i = 0; i < 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
    view.setUint8(i, byte);
  }
  return view.getFloat64(0);
}

/** Sign, biased exponent (11 bits) and fraction (52 bits) as integers. */
export function fields(x: number) {
  const bits = toBits(x);
  const exponent = parseInt(bits.slice(1, 12).join(""), 2);
  const fraction = BigInt("0b" + bits.slice(12).join(""));
  return { sign: bits[0], exponent, fraction };
}

/** Distance from x to the next double away from zero (one ULP). */
export function ulp(x: number): number {
  if (!Number.isFinite(x)) return NaN;
  const bits = toBits(Math.abs(x));
  // Adding 1 to the bit pattern of a positive double gives the next double up.
  for (let i = 63; i >= 0; i--) {
    if (bits[i] === 0) {
      bits[i] = 1;
      break;
    }
    bits[i] = 0;
  }
  return fromBits(bits) - Math.abs(x);
}

/** The exact decimal value a double stores, every digit. */
export function exactDecimal(x: number): string {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return Object.is(x, -0) ? "-0" : "0";
  const { sign, exponent, fraction } = fields(x);
  // value = m × 2^e, with m an integer.
  const m = exponent === 0 ? fraction : fraction | (1n << 52n);
  const e = (exponent === 0 ? 1 : exponent) - 1075;
  let digits: string;
  if (e >= 0) digits = (m << BigInt(e)).toString();
  else {
    // m / 2^k = m × 5^k / 10^k, so the digits are exact.
    const k = -e;
    const scaled = (m * 5n ** BigInt(k)).toString().padStart(k + 1, "0");
    const int = scaled.slice(0, -k);
    const frac = scaled.slice(-k).replace(/0+$/, "");
    digits = frac ? `${int}.${frac}` : int;
  }
  return (sign ? "-" : "") + digits;
}

const view = new DataView(new ArrayBuffer(8));

/** The 64 bits as 16 hex digits. */
export function toHex(x: number): string {
  view.setFloat64(0, x);
  return view.getBigUint64(0).toString(16).padStart(16, "0");
}

/** The neighbouring double: one ULP up (dir 1) or down (dir -1). */
export function nextFloat(x: number, dir: 1 | -1): number {
  if (!Number.isFinite(x)) return x;
  if (x === 0) return dir * Number.MIN_VALUE;
  view.setFloat64(0, x);
  // Positive doubles are ordered like their bit patterns; negatives in reverse.
  const away = x > 0 === dir > 0;
  view.setBigUint64(0, view.getBigUint64(0) + (away ? 1n : -1n));
  return view.getFloat64(0);
}

/** What one set bit at position i (0 = sign) adds, in words. */
export function bitMeaning(x: number, i: number): string {
  if (i === 0) return "sign: 1 makes the number negative";
  const { exponent } = fields(x);
  if (i < 12)
    return `exponent bit: adds 2^${11 - i} = ${2 ** (11 - i)} to the exponent`;
  const k = i - 11; // fraction bit k is worth 2^-k of the leading 1
  if (exponent === 2047)
    return `fraction bit 2^-${k}: any of these set makes NaN`;
  const e = (exponent === 0 ? 1 : exponent) - 1023;
  return `fraction bit: 2^-${k} × 2^${e} = ${2 ** (e - k)}`;
}

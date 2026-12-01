import { colour, escape, perturbed, referenceOrbit } from "./mandelbrot";

/** Rows y0 … y1 − 1 of a w × h render. `span` is the view's width in the complex plane. */
type Band = {
  id: number;
  span: number;
  max: number;
  w: number;
  h: number;
  y0: number;
  y1: number;
};
export type Job =
  | (Band & { kind: "direct"; x: number; y: number })
  // Deep views: the centre in fixed point, every pixel an offset from its orbit.
  | (Band & { kind: "deep"; cre: bigint; cim: bigint })
  // A coarse grid of raw escape counts, used to pick the iteration limit for deep views.
  | {
      id: number;
      kind: "probe";
      cre: bigint;
      cim: bigint;
      span: number;
      max: number;
    };

export type Done =
  | {
      id: number;
      kind: "band";
      w: number;
      y0: number;
      y1: number;
      pixels: Uint8ClampedArray<ArrayBuffer>;
    }
  | { id: number; kind: "probe"; counts: Float64Array<ArrayBuffer> };

// One long reference orbit per view, reused by the probe and every band.
const REF_MAX = 60000;
let cached: { key: string; ref: Float64Array } | null = null;
function ref(cre: bigint, cim: bigint, span: number) {
  const key = `${cre},${cim},${span}`;
  if (cached?.key !== key)
    cached = { key, ref: referenceOrbit(cre, cim, REF_MAX, span) };
  return cached.ref;
}

self.onmessage = ({ data }: MessageEvent<Job>) => {
  if (data.kind === "probe") {
    const G = 32;
    const r = ref(data.cre, data.cim, data.span);
    const counts = new Float64Array(G * G);
    for (let j = 0; j < G; j++)
      for (let i = 0; i < G; i++)
        counts[j * G + i] = perturbed(
          (i / G - 0.5) * data.span,
          (j / G - 0.5) * data.span,
          r,
          data.max,
        );
    self.postMessage({ id: data.id, kind: "probe", counts } satisfies Done, {
      transfer: [counts.buffer],
    });
    return;
  }
  const { id, span, max, w, h, y0, y1 } = data;
  const r = data.kind === "deep" ? ref(data.cre, data.cim, span) : null;
  const pixels = new Uint8ClampedArray(w * (y1 - y0) * 4);
  // Square pixels: one pixel is span / w in both directions.
  for (let py = y0; py < y1; py++) {
    const dy = ((py - h / 2) / w) * span;
    for (let px = 0; px < w; px++) {
      const dx = (px / w - 0.5) * span;
      const n =
        data.kind === "deep"
          ? perturbed(dx, dy, r!, max)
          : escape(data.x + dx, data.y + dy, max);
      const [cr, cg, cb] = colour(n);
      const i = ((py - y0) * w + px) * 4;
      pixels[i] = cr;
      pixels[i + 1] = cg;
      pixels[i + 2] = cb;
      pixels[i + 3] = 255;
    }
  }
  // Transfer the buffer instead of copying it.
  self.postMessage({ id, kind: "band", w, y0, y1, pixels } satisfies Done, {
    transfer: [pixels.buffer],
  });
};

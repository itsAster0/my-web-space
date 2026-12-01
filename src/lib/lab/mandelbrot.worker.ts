import { colour, escape } from "./mandelbrot";

export type Job = {
  id: number;
  x: number;
  y: number;
  span: number;
  max: number;
  size: number;
};
export type Done = {
  id: number;
  size: number;
  pixels: Uint8ClampedArray<ArrayBuffer>;
};

self.onmessage = ({ data }: MessageEvent<Job>) => {
  const { id, x, y, span, max, size } = data;
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let py = 0; py < size; py++) {
    const cy = y + (py / size - 0.5) * span;
    for (let px = 0; px < size; px++) {
      const [r, g, b] = colour(escape(x + (px / size - 0.5) * span, cy, max));
      const i = (py * size + px) * 4;
      pixels[i] = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
      pixels[i + 3] = 255;
    }
  }
  // Transfer the buffer instead of copying it.
  self.postMessage({ id, size, pixels } satisfies Done, {
    transfer: [pixels.buffer],
  });
};

/**
 * Conscious Ambient — shared helpers.
 *
 * Math, value-noise, colour and canvas sprite helpers shared by the ambient
 * scenes and their render loop. Pure browser helpers: no React, no audio.
 */

export const TAU = Math.PI * 2;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a = 1, b?: number) =>
  b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = <T,>(a: T[]): T => a[(Math.random() * a.length) | 0];
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Small deterministic PRNG so scene layouts stay stable between resizes. */
export function mulberry(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RGB = [number, number, number];

const _hc: Record<string, RGB> = {};

/** `#abc` / `#aabbcc` → [r,g,b]. Cached — palettes are queried per frame. */
export function rgb(h: string): RGB {
  let c = _hc[h];
  if (!c) {
    let s = h.slice(1);
    if (s.length === 3) s = s.split("").map((x) => x + x).join("");
    c = _hc[h] = [
      parseInt(s.slice(0, 2), 16),
      parseInt(s.slice(2, 4), 16),
      parseInt(s.slice(4, 6), 16),
    ];
  }
  return c;
}

export const A = (h: string, a: number) => {
  const c = rgb(h);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};

export const mixc = (a: string, b: string, t: number): RGB => {
  const x = rgb(a);
  const y = rgb(b);
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
};

export const RG = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

export const vg = (
  c: CanvasRenderingContext2D,
  y0: number,
  y1: number,
  st: Array<[number, string]>,
) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const s of st) g.addColorStop(s[0], s[1]);
  return g;
};

export function glowSprite(col: string, size = 64): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, A(col, 1));
  g.addColorStop(0.25, A(col, 0.45));
  g.addColorStop(0.6, A(col, 0.12));
  g.addColorStop(1, A(col, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}

export function discSprite(col: string, size = 128): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, A(col, 0.35));
  g.addColorStop(0.7, A(col, 0.42));
  g.addColorStop(0.9, A(col, 0.55));
  g.addColorStop(1, A(col, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  return c;
}

/** Classic 2-D value noise + fbm, seeded once per app run. */
export const Noise = (() => {
  const P = new Uint8Array(512);
  {
    const r = mulberry(1337);
    const a = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) {
      const j = (r() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    for (let i = 0; i < 512; i++) P[i] = a[i & 255];
  }
  const f = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const g = (h: number, x: number, y: number) => {
    switch (h & 7) {
      case 0: return x + y;
      case 1: return x - y;
      case 2: return -x + y;
      case 3: return -x - y;
      case 4: return x;
      case 5: return -x;
      case 6: return y;
      default: return -y;
    }
  };
  function n2(x: number, y: number) {
    const X = Math.floor(x);
    const Y = Math.floor(y);
    const xf = x - X;
    const yf = y - Y;
    const xi = X & 255;
    const yi = Y & 255;
    const u = f(xf);
    const v = f(yf);
    const aa = P[P[xi] + yi];
    const ab = P[P[xi] + yi + 1];
    const ba = P[P[xi + 1] + yi];
    const bb = P[P[xi + 1] + yi + 1];
    const g1 = g(aa, xf, yf);
    const g2 = g(ab, xf, yf - 1);
    const x1 = g1 + u * (g(ba, xf - 1, yf) - g1);
    const x2 = g2 + u * (g(bb, xf - 1, yf - 1) - g2);
    return x1 + v * (x2 - x1);
  }
  function fbm(x: number, y: number, o = 4) {
    let s = 0;
    let a = 0.5;
    let n = 0;
    for (let i = 0; i < o; i++) {
      s += a * n2(x, y);
      n += a;
      x = x * 2.03 + 17.3;
      y = y * 2.03 + 9.1;
      a *= 0.5;
    }
    return s / n;
  }
  return { n2, fbm };
})();

/** Pentatonic scale used by the melodic scenes (C4-ish, two octaves). */
export const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];

/* ── scene contract ─────────────────────────────────────────────────────── */

/** Palettes are scene-specific shapes (strings, numbers, booleans, arrays). */
export type AmbientPalette = Record<string, any>;

/**
 * The live render state handed to every scene: canvas, size, time, pointer
 * parallax, audio level and motion preference. Mutated in place by the loop.
 */
export interface AmbientStage {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  dpr: number;
  t: number;
  dark: boolean;
  pal: AmbientPalette;
  mx: number;
  my: number;
  sx: number;
  sy: number;
  lv: number;
  speed: number;
  reduced: boolean;
}
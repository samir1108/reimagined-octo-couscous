export interface ArcadeInput {
  px: number;
  py: number;
  down: boolean;
  justDown: boolean;
  justUp: boolean;
}

export interface ArcadeContext {
  w: number;
  h: number;
  accent: string;
  bg: string;
  bright: string;
  rng: () => number;
  sfx: (freq: number, dur?: number, type?: OscillatorType, vol?: number) => void;
}

export interface ArcadeImpl {
  score: number;
  t: number;
  done: boolean;
  step(dt: number, input: ArcadeInput): void;
  draw(g: CanvasRenderingContext2D): void;
}

export type ArcadeImplFactory = (ctx: ArcadeContext) => ArcadeImpl;

export interface ArcadeProgress {
  best: number;
  plays: number;
  stars: number;
}

const KEY = "conscious-arcade-v1";

function readAll(): Record<string, ArcadeProgress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function getProgress(gameId: string): ArcadeProgress {
  return readAll()[gameId] || { best: 0, plays: 0, stars: 0 };
}

export function recordRun(gameId: string, score: number): ArcadeProgress {
  const all = readAll();
  const cur = all[gameId] || { best: 0, plays: 0, stars: 0 };
  const best = Math.max(cur.best, Math.round(score));
  const stars = best === 0 ? 0 : best >= 260 ? 3 : best >= 140 ? 2 : 1;
  const next = { best, plays: cur.plays + 1, stars: Math.max(cur.stars, stars) };
  all[gameId] = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
  return next;
}

import { createRng, rngRange, type Rng } from "./rng";

export type MotionKind = "linear" | "sine" | "orbit" | "drift" | "pop";

export interface WitnessObject {
  id: string;
  kind: string;
  bornAt: number;
  ttl: number;
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  vx?: number;
  vy?: number;
  amplitude?: number;
  frequency?: number;
  phase?: number;
  radius: number;
  target?: boolean;
  motion: MotionKind;
  meta?: Record<string, unknown>;
}

export function objectAlive(obj: WitnessObject, t: number): boolean {
  return t >= obj.bornAt && t <= obj.bornAt + obj.ttl;
}

export function objectAge(obj: WitnessObject, t: number): number {
  return Math.max(0, t - obj.bornAt);
}

export function objectPosition(obj: WitnessObject, t: number): { x: number; y: number } {
  const age = objectAge(obj, t);
  const amp = obj.amplitude ?? 0.1;
  const freq = obj.frequency ?? 1;
  const phase = obj.phase ?? 0;

  switch (obj.motion) {
    case "linear":
      return { x: obj.x + (obj.vx ?? 0) * age, y: obj.y + (obj.vy ?? 0) * age };
    case "sine":
      return {
        x: obj.x + Math.sin(age * freq + phase) * amp,
        y: obj.y + Math.cos(age * freq * 0.7 + phase) * amp * 0.5,
      };
    case "orbit": {
      const r = obj.amplitude ?? 0.15;
      const cx = obj.x + (obj.rx ?? 0);
      const cy = obj.y + (obj.ry ?? 0);
      return { x: cx + Math.cos(age * freq + phase) * r, y: cy + Math.sin(age * freq + phase) * r };
    }
    case "drift":
      return {
        x: obj.x + Math.sin(age * freq * 0.6 + phase) * amp,
        y: obj.y + Math.cos(age * freq + phase * 1.7) * amp * 0.8,
      };
    case "pop":
      return { x: obj.x, y: obj.y };
    default:
      return { x: obj.x, y: obj.y };
  }
}

export function objectDistance(obj: WitnessObject, px: number, py: number, t: number): number {
  const p = objectPosition(obj, t);
  return Math.hypot(p.x - px, p.y - py);
}

export function hitTest(
  objects: readonly WitnessObject[],
  px: number,
  py: number,
  t: number,
  padding = 0,
): WitnessObject | null {
  let best: WitnessObject | null = null;
  let bestDist = Infinity;
  for (const obj of objects) {
    if (!objectAlive(obj, t)) continue;
    const d = objectDistance(obj, px, py, t);
    if (d <= obj.radius + padding && d < bestDist) {
      best = obj;
      bestDist = d;
    }
  }
  return best;
}

export function pruneDead(objects: WitnessObject[], t: number): WitnessObject[] {
  return objects.filter((o) => objectAlive(o, t));
}

export function nearestObject(
  objects: readonly WitnessObject[],
  px: number,
  py: number,
  t: number,
  exclude?: string,
): WitnessObject | null {
  let best: WitnessObject | null = null;
  let bestDist = Infinity;
  for (const obj of objects) {
    if (!objectAlive(obj, t) || obj.id === exclude) continue;
    const d = objectDistance(obj, px, py, t);
    if (d < bestDist) {
      best = obj;
      bestDist = d;
    }
  }
  return best;
}

export interface SpawnerOptions {
  seed: number | string;
  count: number;
  firstAt?: number;
  interval?: number;
  ttl?: number | [number, number];
  radius?: number | [number, number];
  kind?: string;
  motion?: MotionKind;
  amplitude?: number | [number, number];
  frequency?: number | [number, number];
  targetRatio?: number;
  margin?: number;
}

export interface Spawner {
  readonly total: number;
  step(t: number): WitnessObject[];
}

export function createSpawner(opts: SpawnerOptions): Spawner {
  const rng: Rng = createRng(opts.seed);
  const margin = opts.margin ?? 0.12;
  const firstAt = opts.firstAt ?? 0.3;
  const interval = opts.interval ?? 0.8;
  const kind = opts.kind ?? "object";
  const motion = opts.motion ?? "drift";

  const pick = (v: number | [number, number] | undefined, fallback: number): number => {
    if (Array.isArray(v)) return rngRange(rng, v[0], v[1]);
    return v ?? fallback;
  };

  const scheduled = Array.from({ length: opts.count }, (_, i) => {
    const bornAt = firstAt + i * interval + rngRange(rng, -interval * 0.15, interval * 0.15);
    return {
      bornAt: Math.max(0, bornAt),
      x: rngRange(rng, margin, 1 - margin),
      y: rngRange(rng, margin, 1 - margin),
      ttl: pick(opts.ttl, 4),
      radius: pick(opts.radius, 0.05),
      amplitude: pick(opts.amplitude, 0.08),
      frequency: pick(opts.frequency, 1.2),
      phase: rngRange(rng, 0, Math.PI * 2),
      target: rng() < (opts.targetRatio ?? 0.5),
    };
  });

  let cursor = 0;
  const spawned: WitnessObject[] = [];

  return {
    get total() {
      return opts.count;
    },
    step(t: number) {
      const fresh: WitnessObject[] = [];
      while (cursor < scheduled.length && scheduled[cursor].bornAt <= t) {
        const s = scheduled[cursor];
        const obj: WitnessObject = {
          id: `${kind}-${cursor}`,
          kind,
          bornAt: s.bornAt,
          ttl: s.ttl,
          x: s.x,
          y: s.y,
          radius: s.radius,
          amplitude: s.amplitude,
          frequency: s.frequency,
          phase: s.phase,
          target: s.target,
          motion,
        };
        spawned.push(obj);
        fresh.push(obj);
        cursor += 1;
      }
      return fresh;
    },
  };
}

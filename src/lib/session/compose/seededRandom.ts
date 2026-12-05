/**
 * Deterministic randomness for the session brain.
 *
 * Every session carries a seed built from its own inputs, so the same reader
 * on the same minute gets the same sitting — while a different reader, or a
 * different gate, gets a different one. No Math.random anywhere.
 */

export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface SeededRandom {
  /** 0..1. */
  next(): number;
  /** Pick one item, never the empty array. */
  pick<T>(items: readonly T[]): T;
  /** Pick `count` distinct items, or all of them when there are fewer. */
  pickMany<T>(items: readonly T[], count: number): T[];
}

export function seedString(seed: string): SeededRandom {
  // xorshift32: 32 bits of state, no library, fully reproducible.
  let state = hashSeed(seed) || 0x9e3779b9;
  const next = (): number => {
    state ^= (state << 13) >>> 0;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= (state << 5) >>> 0;
    state >>>= 0;
    return state / 0x100000000;
  };
  return {
    next,
    pick<T>(items: readonly T[]): T {
      if (items.length === 0) throw new Error("seedString.pick: empty list");
      return items[Math.floor(next() * items.length) % items.length];
    },
    pickMany<T>(items: readonly T[], count: number): T[] {
      const pool = [...items];
      const out: T[] = [];
      while (pool.length > 0 && out.length < count) {
        const index = Math.floor(next() * pool.length) % pool.length;
        out.push(pool.splice(index, 1)[0]);
      }
      return out;
    },
  };
}

/** Stable pick: same seed and same list always agree, regardless of position. */
export function pick<T>(items: readonly T[], seed: string): T {
  return seedString(seed).pick(items);
}

/** The first item of `items` not present in `used`, seeded among the ties. */
export function pickFresh<T extends string>(items: readonly T[], used: readonly string[], seed: string): T {
  const fresh = items.filter((item) => !used.includes(item));
  return pick(fresh.length > 0 ? fresh : items, seed);
}
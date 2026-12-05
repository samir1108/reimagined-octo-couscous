/**
 * Orb lifecycle — the sitting's visual spine as a tiny observable store.
 *
 * Every act of a session changes the orb: it wakes, breathes, settles on the
 * gate accent, mirrors the active engine, threads to the next step, exhales at
 * the seal. Components subscribe; nothing animates on its own.
 */

export type OrbPhase = "dormant" | "wake" | "breathe" | "settle" | "mirror" | "thread" | "exhale";

export interface OrbState {
  phase: OrbPhase;
  gate: string;
  engine?: string;
  intensity: number;
  paused: boolean;
  seq: number;
}

type Listener = () => void;

let state: OrbState = {
  phase: "dormant",
  gate: "day",
  intensity: 1,
  paused: false,
  seq: 0,
};

const listeners = new Set<Listener>();

function set(next: Partial<OrbState>) {
  state = { ...state, ...next, seq: state.seq + 1 };
  for (const listener of listeners) listener();
}

export const orb = {
  get: (): OrbState => state,
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  wake() {
    set({ phase: "wake", paused: false });
  },
  breathe(gate = state.gate) {
    set({ phase: "breathe", gate, engine: undefined, paused: false });
  },
  settle(gate: string) {
    set({ phase: "settle", gate, paused: false });
  },
  mirror(engine: string, intensity = state.intensity) {
    const safe = Math.max(1, Math.min(5, Math.round(intensity) || 1));
    set({ phase: "mirror", engine, intensity: safe, paused: false });
  },
  thread() {
    set({ phase: "thread" });
  },
  exhale() {
    set({ phase: "exhale", paused: false });
  },
  pause() {
    set({ paused: true });
  },
  resume() {
    set({ paused: false });
  },
  reset() {
    set({ phase: "dormant", engine: undefined, intensity: 1, paused: false });
  },
};
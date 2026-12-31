/**
 * sessionPulse.ts — before/after pulse for a sitting (F24).
 *
 * Two 1-tap readings (mood, energy) captured at the start and end of a sitting.
 * The delta closes the outcome loop (the completion path had `undefined`
 * mood/energy placeholders before this). Best-effort local persistence.
 */
import type { KeyValueStorage } from "./sessionContinuity";

export type PulsePhase = "before" | "after";

export interface Pulse {
  mood: number;
  energy: number;
  at: string;
}

const clamp10 = (v: number) => Math.max(0, Math.min(10, Number.isFinite(v) ? v : 5));

function defaultStorage(): KeyValueStorage | null {
  try {
    if (typeof localStorage !== "undefined") return localStorage;
  } catch {
    /* unavailable */
  }
  return null;
}

export function pulseKey(userId: string, sessionId: string, phase: PulsePhase): string {
  return `sat.pulse.v1.${userId}.${sessionId}.${phase}`;
}

export function savePulse(
  userId: string,
  sessionId: string,
  phase: PulsePhase,
  pulse: { mood: number; energy: number; at?: string },
  storage: KeyValueStorage | null = defaultStorage(),
): boolean {
  if (!storage || !userId || !sessionId) return false;
  try {
    const value: Pulse = {
      mood: clamp10(pulse.mood),
      energy: clamp10(pulse.energy),
      at: pulse.at ?? new Date().toISOString(),
    };
    storage.setItem(pulseKey(userId, sessionId, phase), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadPulse(
  userId: string,
  sessionId: string,
  phase: PulsePhase,
  storage: KeyValueStorage | null = defaultStorage(),
): Pulse | null {
  if (!storage || !userId || !sessionId) return null;
  try {
    const raw = storage.getItem(pulseKey(userId, sessionId, phase));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Pulse> | null;
    if (!parsed || typeof parsed !== "object") return null;
    return { mood: clamp10(Number(parsed.mood)), energy: clamp10(Number(parsed.energy)), at: String(parsed.at ?? "") };
  } catch {
    return null;
  }
}

export interface PulseDelta {
  mood: number | null;
  energy: number | null;
  direction: "up" | "down" | "flat" | "unknown";
}

export function pulseDelta(before: Pulse | null, after: Pulse | null): PulseDelta {
  if (!before || !after) return { mood: null, energy: null, direction: "unknown" };
  const mood = Math.round((after.mood - before.mood) * 100) / 100;
  const energy = Math.round((after.energy - before.energy) * 100) / 100;
  const combined = mood + energy;
  const direction = combined > 0.5 ? "up" : combined < -0.5 ? "down" : "flat";
  return { mood, energy, direction };
}

/** Labels for correlate-session-outcome (mood string + energy bucket). */
export function pulseLabels(pulse: Pulse | null): { mood: string | null; energy: "low" | "medium" | "high" | null } {
  if (!pulse) return { mood: null, energy: null };
  const mood = pulse.mood >= 7 ? "good" : pulse.mood >= 4 ? "neutral" : "low";
  const energy: "low" | "medium" | "high" = pulse.energy >= 7 ? "high" : pulse.energy >= 4 ? "medium" : "low";
  return { mood, energy };
}

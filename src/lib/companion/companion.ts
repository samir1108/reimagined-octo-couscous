/**
 * companion.ts — the relationship layer helpers (Phase 7).
 *
 * The app stops being a tool when it remembers you and speaks first. These
 * pure functions turn the Twin and a small amount of context into the three
 * things a companion does every day:
 *
 *   opening  — one line that meets the reader where they are (gate, energy, Twin)
 *   mirror   — "how I've changed": the strongest non-null readings from the
 *              same Twin, framed as a lens — not a clinical score
 *   follow-up — tomorrow's question from yesterday's intention
 *
 * Everything here is honest about what it is: a reflective companion, not a
 * therapist, not a deity, not a substitute for care.
 */

import { decide } from "@/lib/intelligence/decision";
import { latentView } from "@/lib/intelligence/latentVars";
import type { Twin } from "@/lib/intelligence/twin";

export const COMPANION_BOUNDARY =
  "I am a reflective companion — not a therapist, not a deity, not a substitute for care.";

export type CompanionAction = "practice" | "reflect" | "rest" | "silence" | "ask" | "nothing";
export type CompanionOpeningKind = "greeting" | "follow_up" | "mirror" | "rest";

export interface CompanionOpening {
  kind: CompanionOpeningKind;
  line: string;
  action: CompanionAction;
}

export interface CompanionMirrorLine {
  id: string;
  label: string;
  score: number;
  basis: string[];
}

export interface CompanionMirror {
  lines: CompanionMirrorLine[];
  note: string;
}

const GATE_GREETINGS: Record<string, string> = {
  morning: "Morning. The day hasn't asked anything of you yet.",
  midday: "Midday. Half the day is still yours to choose.",
  evening: "Evening. The day can be put down now.",
  night: "Night. The last hour is for letting go, not fixing.",
};

/**
 * One line that opens the day's encounter with the companion.
 *
 * Order of precedence: an explicit follow-up from yesterday, then the Twin's
 * own decision (rest / silence / practice / ask), then a plain gate greeting.
 */
export function companionOpening(input: {
  gate?: string | null;
  twin?: Twin | null;
  followUp?: string | null;
}): CompanionOpening {
  const followUp = input.followUp?.trim();
  if (followUp) {
    return { kind: "follow_up", line: followUp, action: "reflect" };
  }

  const twin = input.twin ?? null;
  if (twin && Object.keys(twin.beliefs).length > 0) {
    const decision = decide(twin, { gate: input.gate ?? "any", energy: null, minutes: null });
    const action = (decision.action ?? "practice") as CompanionAction;
    if (action === "rest" || action === "silence" || action === "nothing") {
      return {
        kind: "rest",
        line: decision.because || "The body has been carrying a lot. Let us just sit — nothing to fix today.",
        action,
      };
    }
    if (action === "ask") {
      return {
        kind: "greeting",
        line: "I don't know you well enough yet to choose for you — tell me how you are.",
        action: "ask",
      };
    }
    return {
      kind: "greeting",
      line: decision.because || "You're here. One short sitting, shaped from what you've been living.",
      action,
    };
  }

  return {
    kind: "greeting",
    line: GATE_GREETINGS[input.gate ?? ""] ?? "You're here. Let's begin where you are.",
    action: "ask",
  };
}

/**
 * "How I've changed" — the strongest readings from the Twin, as a lens.
 * Returns null when the Twin has too little evidence to say anything.
 */
export function companionMirror(twin: Twin | null | undefined, limit = 3): CompanionMirror | null {
  if (!twin) return null;
  const readings = latentView(twin)
    .filter((r): r is typeof r & { score: number } => typeof r.score === "number" && r.score !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit))
    .map((r) => ({ id: r.id, label: r.label, score: r.score, basis: r.basis }));
  if (readings.length === 0) return null;
  return {
    lines: readings,
    note: "Derived from your own evidence — a lens for reflection, not a clinical measure.",
  };
}

/** Tomorrow's question from yesterday's intention. */
export function followUpLine(intention: string, when = "Yesterday"): string {
  const clean = intention.trim();
  return `${when} you said: "${clean}". How did it go?`;
}

/** The boundary line every companion surface can show. */
export function companionBoundary(): string {
  return COMPANION_BOUNDARY;
}

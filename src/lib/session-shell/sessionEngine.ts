/**
 * Session engine — decides how many steps a sitting gets and which framework
 * (arc) it follows. Pure: same inputs → same decision.
 *
 * Precedence: safety → explicit mode → intent → gate/energy. The reader's
 * minutes only scale the arc, never the framework's step ceiling.
 */
import { SESSION_FRAMEWORKS, type SessionFramework, type SessionMode } from "./frameworks";

export interface SentenceEngineInput {
  intent?: string | null;
  minutes: number;
  energy?: "low" | "medium" | "high" | string | null;
  gate?: string | null;
  mode?: SessionMode | null;
  safety?: "clear" | "adapt" | "rest_only" | "hold" | "refer" | null;
  preferredFramework?: string | null;
}

export interface SessionDecision {
  framework: SessionFramework;
  mode: SessionMode;
  steps: number;
  secondsPerStep: number;
  budgetSeconds: number;
  arc: string[];
  reasons: string[];
}

const MODE_CAP: Record<SessionMode, { min: number; max: number }> = {
  single: { min: 1, max: 1 },
  sequence: { min: 2, max: 7 },
  open: { min: 1, max: 24 },
};

const SAFE_FRAMEWORK_IDS = new Set(["crisis_ground"]);

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function byId(id: string): SessionFramework | undefined {
  return SESSION_FRAMEWORKS.find((framework) => framework.id === id);
}

/**
 * Score the expanded arc library against the reader's language, gate, energy
 * and time. Only used when no explicit mode/preference/intent rule has won.
 */
function scoreFramework(
  intent: string,
  gate: string,
  energy: string,
  minutes: number,
): SessionFramework | undefined {
  if (!intent.trim()) return undefined;
  const scored = SESSION_FRAMEWORKS.filter((framework) => !framework.groundingOnly)
    .map((framework) => {
      const tagHits = (framework.tags ?? []).filter((tag) => intent.includes(tag)).length;
      const gateFit = framework.gates ? (framework.gates.includes(gate) ? 2 : -1) : 0;
      const energyFit = framework.energy ? (framework.energy.includes(energy as "low") ? 1 : -1) : 0;
      const minuteFit = minutes >= framework.minutes.min && minutes <= framework.minutes.max ? 1 : 0;
      return { framework, score: tagHits * 4 + gateFit + energyFit + minuteFit };
    })
    .sort((a, b) => b.score - a.score);
  const best = scored[0];
  return best && best.score > 0 ? best.framework : undefined;
}

/** Choose the arc for this sitting. Never throws. */
export function decideSession(input: SentenceEngineInput): SessionDecision {
  const reasons: string[] = [];
  const minutes = Math.max(1, Math.round(Number(input.minutes) || 0));
  const safety = input.safety ?? "clear";
  const intent = (input.intent ?? "").toLowerCase();

  let mode: SessionMode = input.mode ?? "sequence";
  let framework: SessionFramework | undefined;

  // 1. Safety outranks everything.
  if (safety === "hold" || safety === "refer" || safety === "rest_only") {
    framework = byId("crisis_ground");
    mode = "single";
    reasons.push(`safety:${safety} → grounding only`);
  }

  // 2. Explicit reader choice.
  if (!framework && input.mode === "single") {
    framework = byId("single_keystone");
    reasons.push("reader chose one practice");
  }
  if (!framework && input.mode === "open") {
    framework = byId("field_open");
    reasons.push("reader chose an open unfolding");
  }
  if (!framework && input.preferredFramework) {
    const preferred = byId(input.preferredFramework);
    if (preferred) {
      framework = preferred;
      mode = preferred.mode;
      reasons.push(`preferred framework "${preferred.id}"`);
    }
  }

  // 3. Intent.
  if (!framework) {
    if (/sleep|bed|night|rest/.test(intent)) {
      framework = byId("sleep_release");
      reasons.push("intent names sleep/rest");
    } else if (/apolog|repair|relationship|conflict|conversation|boundary/.test(intent)) {
      framework = byId("relational_repair");
      reasons.push("intent names relational repair");
    } else if (/inquiry|who am i|truth|awareness|self/.test(intent)) {
      framework = byId("deep_inquiry");
      reasons.push("intent names inquiry");
    } else if (/open|space|unfold|longer/.test(intent)) {
      framework = byId("field_open");
      mode = "open";
      reasons.push("intent asks for space");
    }
  }

  // 4. Gate and energy.
  if (!framework) {
    const gate = (input.gate ?? "").toLowerCase();
    const energy = input.energy ?? "medium";
    // The expanded arc library speaks the reader's language first.
    framework = scoreFramework(intent, gate, String(energy), minutes);
    if (framework) reasons.push(`intent tags matched "${framework.id}"`);
    else if (gate === "morning") framework = byId("morning_threshold");
    else if (gate === "midday") framework = byId("midday_reset");
    else if (gate === "evening" || gate === "night") {
      framework = energy === "low" ? byId("sleep_release") : byId("evening_unwind");
    }
    if (!framework && energy === "low") framework = byId("midday_reset");
    if (!framework) framework = byId("morning_threshold");
    reasons.push(`gate/energy fallback (${gate || "any"} · ${energy})`);
  }

  const resolved = framework ?? byId("single_keystone")!;
  const safetyBlocked = safety === "hold" || safety === "refer" || safety === "rest_only";
  if (safetyBlocked && !SAFE_FRAMEWORK_IDS.has(resolved.id)) {
    // Defensive: never let a non-safe arc win after a safety verdict.
    return decideSession({ ...input, safety, mode: "single" });
  }

  const mins = Math.max(resolved.minutes.min, Math.min(resolved.minutes.max, minutes));
  const cap = MODE_CAP[resolved.mode === "open" ? "open" : resolved.mode];
  const desired = clampInt(mins / Math.max(1, resolved.minutesPerStep), resolved.steps.min, resolved.steps.max);
  const steps = clampInt(desired, cap.min, cap.max);
  const secondsPerStep = Math.max(15, Math.round((mins * 60) / Math.max(1, steps)));

  return {
    framework: resolved,
    mode: resolved.mode,
    steps,
    secondsPerStep,
    budgetSeconds: mins * 60,
    arc: resolved.phases,
    reasons,
  };
}

/** Composer contract string: what the server must respect. */
export function decisionContract(decision: SessionDecision): string {
  return [
    `Framework: ${decision.framework.id} (${decision.framework.label}).`,
    `Mode: ${decision.mode}. Steps: exactly ${decision.steps}.`,
    `Arc: ${decision.arc.join(" → ")}.`,
    `Each step about ${Math.max(1, Math.round(decision.secondsPerStep / 60))} min; total ${Math.round(decision.budgetSeconds / 60)} min.`,
    decision.framework.groundingOnly
      ? "Grounding only: no witnessing, no inquiry, no confrontation."
      : "",
    "No exclamation marks, no streaks, no scores. Include a stop path.",
  ]
    .filter(Boolean)
    .join(" ");
}
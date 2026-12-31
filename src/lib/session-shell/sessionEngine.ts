/**
 * Session engine — decides how many steps a sitting gets and which framework
 * (arc) it follows. Pure: same inputs → same decision.
 *
 * Precedence: safety → explicit mode → intent → gate/energy. The reader's
 * minutes only scale the arc, never the framework's step ceiling.
 */
import { MODE_CAP, SESSION_FRAMEWORKS, type SessionFramework, type SessionMode } from "./frameworks";
import type { BrainHint } from "@/lib/intelligence/brainHint";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

export interface SentenceEngineInput {
  intent?: string | null;
  minutes: number;
  energy?: "low" | "medium" | "high" | string | null;
  gate?: string | null;
  mode?: SessionMode | null;
  safety?: "clear" | "adapt" | "rest_only" | "hold" | "refer" | null;
  preferredFramework?: string | null;
  /** What the Personal Twin concluded. Null/absent leaves the decision unchanged. */
  brain?: BrainHint | null;
  /** The Unified State Vector — the one state object every engine reads. */
  state?: UnifiedStateVector | null;
  /**
   * 0..N day-stable rotation across the reader's developmental domains. The
   * brain's default is "work the weakest dimension", which keeps landing on
   * observation for most Twins; the rotation keeps the sitting varied while
   * staying inside the domains the Twin actually speaks. 0 = no rotation.
   */
  brainRotation?: number;
  /**
   * One of the four classical yogic paths. When set (and the brain is not
   * asking for rest), it steers the arc through the frameworks that path
   * speaks — so the composer draws from Karma/Bhakti/Jnana/Raja, not only
   * observation.
   */
  yogaPath?: "karma" | "bhakti" | "jnana" | "raja" | null;
}

/** Framework tags each yogic path can speak through. */
const YOGA_PATH_TAGS: Record<"karma" | "bhakti" | "jnana" | "raja", string[]> = {
  karma: ["purpose", "integration", "relationship", "meaning", "work", "action"],
  bhakti: ["devotion", "relationship", "surrender", "gratitude", "faith", "prayer"],
  jnana: ["inquiry", "self", "truth", "meaning", "who am i", "identity"],
  raja: ["breath", "focus", "body", "awareness", "sleep", "attention"],
};

/** Rotation order across the developmental domains the frameworks can speak. */
const BRAIN_DOMAIN_ORDER = [
  "awareness",
  "body",
  "breath",
  "relationship",
  "purpose",
  "integration",
  "focus",
  "self",
  "truth",
  "sleep",
];

export interface SessionDecision {
  framework: SessionFramework;
  mode: SessionMode;
  steps: number;
  secondsPerStep: number;
  budgetSeconds: number;
  arc: string[];
  reasons: string[];
}

// MODE_CAP lives in frameworks.ts — the one step-count contract.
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
  requestedMode: SessionMode | null = null,
): SessionFramework | undefined {
  if (!intent.trim()) return undefined;
  const scored = SESSION_FRAMEWORKS.filter(
    (framework) => !framework.groundingOnly && (requestedMode === null || framework.mode === requestedMode),
  )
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
  const requestedMode: SessionMode | null = input.mode ?? null;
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
    if (/\b(sleep|sleepy|bed|bedtime|night|rest|restless|tired)\b/.test(intent)) {
      framework = byId("sleep_release");
      reasons.push("intent names sleep/rest");
    } else if (/\b(apolog|repair|relationship|conflict|conversation|boundary)/.test(intent)) {
      framework = byId("relational_repair");
      reasons.push("intent names relational repair");
    } else if (/\b(inquiry|truth|awareness)\b|who am i|\bself\b/.test(intent)) {
      framework = byId("deep_inquiry");
      reasons.push("intent names inquiry");
    } else if (/\b(open|space|unfold|longer)/.test(intent) && (requestedMode === null || requestedMode === "open")) {
      framework = byId("field_open");
      mode = "open";
      reasons.push("intent asks for space");
    }
  }

  // 3.5 The brain's own reading. Consulted only after the reader's explicit
  // mode, preference and language, so it never overrides "I cannot sleep" — it
  // fills the gap where the decider would otherwise fall back to gate/energy.
  const brain = input.brain ?? null;
  const resting = Boolean(brain && (brain.action === "rest" || brain.action === "nothing" || brain.action === "silence"));
  if (!framework && input.yogaPath && !resting) {
    const tags = YOGA_PATH_TAGS[input.yogaPath] ?? [];
    const matches = SESSION_FRAMEWORKS.filter(
      (f) => !f.groundingOnly && (f.tags ?? []).some((tag) => tags.includes(tag)),
    );
    const match =
      (requestedMode ? matches.find((f) => f.mode === requestedMode) : undefined) ??
      (!requestedMode ? matches.find((f) => f.mode === "sequence") ?? matches[0] : undefined);
    if (match) {
      framework = match;
      reasons.push(`yoga path ${input.yogaPath} → ${match.id}`);
    }
  }

  if (!framework && brain) {
    if (brain.action === "rest" || brain.action === "nothing" || brain.action === "silence") {
      framework = byId("sleep_release") ?? byId("evening_unwind");
      if (framework) reasons.push(`brain:${brain.action} → ${framework.id}`);
    } else if (brain.action === "practice" && brain.weakestDomain) {
      // The brain's default is "work the weakest dimension", which keeps
      // landing on the same arc (usually observation) for most Twins. A
      // day-stable rotation moves through the domains the Twin can speak so
      // the sitting stays personal without becoming a single broken record.
      const rotation = Math.max(0, Math.trunc(input.brainRotation ?? 0));
      const baseIdx = BRAIN_DOMAIN_ORDER.indexOf(brain.weakestDomain);
      const pickDomain =
        rotation > 0 && baseIdx >= 0
          ? BRAIN_DOMAIN_ORDER[(baseIdx + rotation) % BRAIN_DOMAIN_ORDER.length]
          : brain.weakestDomain;
      const rotated = SESSION_FRAMEWORKS.filter(
        (f) => !f.groundingOnly && (f.tags ?? []).includes(pickDomain as string),
      );
      const pool =
        rotated.length > 0
          ? rotated
          : SESSION_FRAMEWORKS.filter((f) => !f.groundingOnly && (f.tags ?? []).includes(brain.weakestDomain as string));
      // Explicit mode wins: a reader who asked for a sequence must not get a
      // micro arc just because the tag match came first in the expanded list.
      const match =
        (requestedMode ? pool.find((f) => f.mode === requestedMode) : undefined) ??
        (!requestedMode ? pool.find((f) => f.mode === "sequence") ?? pool[0] : undefined);
      if (match) {
        framework = match;
        reasons.push(`brain: weakest ${brain.weakest} → ${match.id}`);
        if (brain.practice) {
          reasons.push(
            `brain: most-developed practice ${brain.practice.practiceId} (level ${brain.practice.level.toFixed(1)}, ready ${brain.practice.readiness.toFixed(2)})`,
          );
        }
      }
    }
  }

  // 4. Gate and energy.
  if (!framework) {
    const gate = (input.gate ?? "").toLowerCase();
    const energy = input.energy ?? "medium";
    // The expanded arc library speaks the reader's language first.
    framework = scoreFramework(intent, gate, String(energy), minutes, requestedMode);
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
  let steps = clampInt(desired, cap.min, cap.max);

  // The brain can widen or narrow the sitting by one step — a steady, well-known
  // reader is ready for one more; a tired or contradictory one gets one fewer.
  if (brain) {
    if ((brain.action === "rest" || brain.action === "silence" || brain.action === "nothing") && steps > cap.min) {
      steps = Math.max(cap.min, steps - 1);
      reasons.push(`brain: keep it small → ${steps} steps`);
    } else if (brain.action === "practice" && brain.coverage >= 0.7 && steps < cap.max) {
      steps = Math.min(cap.max, steps + 1);
      reasons.push(`brain: steady and ready → ${steps} steps`);
    }
    if (brain.duePractice) {
      reasons.push(`brain: review due → ${brain.duePractice.practiceId}`);
    }
  }

  // Unified State Vector — the same state the composer reads. Early readers get
  // a gentle cap; high life-stress and a top salience mirror are surfaced so
  // the decision explains itself from the state, not from ad-hoc fields.
  const state = input.state ?? null;
  if (state) {
    if (typeof state.vLevel === "number" && state.vLevel < 3 && steps > cap.min) {
      steps = Math.max(cap.min, steps - 1);
      reasons.push(`state: low V-Level (${state.vLevel}) → gentle ${steps} steps`);
    }
    if (state.lifeStress >= 0.6) {
      reasons.push(`state: life stress ${state.lifeStress} → gentle arc`);
    }
    const top = state.salience[0];
    if (top && top.score >= 0.6) {
      reasons.push(`state: priority ${top.id} (${top.reasons.join(", ")})`);
    }
  }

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
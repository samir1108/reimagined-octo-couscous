/**
 * explainSitting.ts — "Why this sitting" (F23).
 *
 * Turns the decision + Unified State Vector into a structured, evidence-tagged
 * explanation: every reason names its source (safety / brain / state / intent),
 * and missing evidence is listed as uncertainty instead of hidden.
 */
import type { SessionDecision } from "./sessionEngine";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

export type ExplanationKind = "safety" | "choice" | "intent" | "gate" | "brain" | "state" | "knowledge";

export interface SittingEvidence {
  kind: ExplanationKind;
  label: string;
  detail?: string | null;
  evidenceId?: string | null;
}

export interface SittingExplanation {
  summary: string;
  evidence: SittingEvidence[];
  uncertainty: string[];
  confidence: number;
}

function kindForReason(reason: string): ExplanationKind {
  if (reason.startsWith("safety:")) return "safety";
  if (reason.startsWith("brain:")) return "brain";
  if (reason.startsWith("state:")) return "state";
  if (reason.startsWith("reader chose")) return "choice";
  if (reason.startsWith("intent")) return "intent";
  return "gate";
}

export interface ExplainSittingInput {
  decision: SessionDecision;
  state?: UnifiedStateVector | null;
  brain?: { action?: string; reason?: string } | null;
  knowledge?: {
    concepts?: readonly string[];
    citations?: ReadonlyArray<{ slug: string; title: string }>;
  } | null;
}

export function explainSitting(input: ExplainSittingInput): SittingExplanation {
  const { decision, state, knowledge } = input;
  const evidence: SittingEvidence[] = [];
  const uncertainty: string[] = [];

  for (const reason of decision.reasons ?? []) {
    evidence.push({ kind: kindForReason(reason), label: reason });
  }
  if (input.brain) {
    evidence.push({
      kind: "brain",
      label: input.brain.reason ?? input.brain.action ?? "twin hint",
    });
  }

  if (state) {
    if (typeof state.vLevel === "number") {
      evidence.push({ kind: "state", label: `V-Level ${state.vLevel}`, evidenceId: "v_level" });
    } else {
      uncertainty.push("V-Level unknown");
    }
    if (state.lifeStress > 0) {
      evidence.push({ kind: "state", label: `life stress ${state.lifeStress}` });
    }
    for (const item of state.salience ?? []) {
      evidence.push({
        kind: "state",
        label: `priority ${item.id}`,
        detail: item.reasons.join(", "),
        evidenceId: item.id,
      });
    }
    if (state.salience.length === 0) uncertainty.push("no priority mirrors yet");
    for (const loopId of state.loops ?? []) {
      evidence.push({ kind: "state", label: `active loop ${loopId}`, evidenceId: `loop:${loopId}` });
    }
  } else {
    uncertainty.push("no state snapshot for this sitting");
  }

  for (const concept of knowledge?.concepts ?? []) {
    evidence.push({ kind: "knowledge", label: `concept: ${concept}`, evidenceId: `concept:${concept}` });
  }
  for (const citation of knowledge?.citations ?? []) {
    evidence.push({ kind: "knowledge", label: citation.title, evidenceId: citation.slug });
  }

  let confidence = 0.4;
  if (state?.vLevel !== null && typeof state?.vLevel === "number") confidence += 0.15;
  if ((state?.salience?.length ?? 0) > 0) confidence += 0.2;
  if (evidence.some((e) => e.kind === "brain")) confidence += 0.1;
  if (evidence.some((e) => e.kind === "safety")) confidence += 0.15;
  confidence = Math.round(Math.min(1, confidence) * 100) / 100;

  const top = evidence[0];
  const summary = `${decision.framework?.id ?? "sitting"} · ${decision.steps} steps · ${decision.mode}${
    top ? ` — ${top.label}` : ""
  }`;

  return { summary, evidence, uncertainty, confidence };
}

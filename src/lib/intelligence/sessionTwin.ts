/**
 * sessionTwin.ts — fold a completed sitting into the Personal Twin.
 *
 * The Twin is fed by evidence, and a sitting is evidence: which practices ran,
 * how well they were engaged with, and — through the impact bridge — which
 * quantities they touched. Those signals carry `estimated` provenance, which the
 * Twin records honestly rather than presenting as something the reader reported.
 *
 * This is deliberately a separate function from the nudges that update the
 * dimension profile: those are a different ledger, and keeping them apart means
 * a change to one cannot silently corrupt the other.
 */

import { generateWidgetSignals } from "./impactBridge";
import { toIntelligenceSignals, type HumanSignal } from "./humanSignal";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import type { StepKind } from "@/lib/session-shell/types";
import type { UnderstoodInput, Signal, SignalDomain } from "./signals";

/** A step as the completion path sees it. */
export interface CompletedStepLike {
  kind: StepKind;
  title?: string;
  durationSeconds?: number;
  /** Seconds the plan allotted this step, when known — the honesty denominator. */
  plannedSeconds?: number;
  params?: Record<string, unknown>;
  payload?: Record<string, unknown>;
}

export interface PlanStepLike {
  kind: StepKind;
  params?: Record<string, unknown>;
}

/** Composition dimension → the domain that measures it. */
const DIMENSION_DOMAIN: Record<string, SignalDomain> = {
  body: "body",
  emotion: "emotion",
  thought: "thought",
  spirit: "awareness",
  action: "behaviour",
  connection: "relationship",
};

/**
 * Evidence per step — did the reader actually do the thing, not just tap Next.
 *
 * This is the ONE quality computation, shared with the completion screen's
 * nudges (`unifiedSessionCompletion`). Before unification the Twin used a
 * separate, lenient rule (0.7 by default), so a tap-through step wrote a belief
 * at ~0.66 confidence while the screen showed the honest number. One sitting,
 * one quality.
 */
export function stepEvidence(
  step: CompletedStepLike,
  planned?: { durationSeconds?: number; est_minutes?: number },
): number {
  const payload = step.payload as { skipped?: boolean; data?: Record<string, unknown> } | undefined;
  if (payload?.skipped) return 0;
  const data = ((payload?.data ?? step.payload ?? {}) as Record<string, unknown>);
  const plannedSeconds = Math.max(
    30,
    Number(planned?.durationSeconds) || Number(step.plannedSeconds) || (Number(planned?.est_minutes) || 1) * 60,
  );
  const spent = Number(step.durationSeconds) || 0;

  switch (step.kind) {
    case "journal": {
      const chars = Number(data.chars) || String(data.text || "").trim().length;
      return Math.max(0, Math.min(1, chars / 40));
    }
    case "reflection": {
      const chars = Number(data.chars) || String(data.reflection || "").trim().length;
      return chars >= 3 ? 1 : chars / 3;
    }
    case "micro-act": {
      if (data.done === true) return 1;
      if (data.committed === true) return 0.5;
      return 0;
    }
    case "witness": {
      const done = Number(data.durationSec) || spent;
      if (data.partial === true) return Math.max(0, Math.min(0.8, done / plannedSeconds));
      return Math.max(0, Math.min(1, done / plannedSeconds));
    }
    case "breathwork":
    case "practice": {
      const done = Number(data.durationSec) || spent;
      return Math.max(0, Math.min(1, done / plannedSeconds));
    }
    case "wisdom-read": {
      const line = String(data.highlight || "").trim();
      return line.length >= 3 ? 1 : 0;
    }
    case "guide-chat":
    case "temple-chat": {
      const answer = String(data.answer || data.text || "").trim();
      return answer.length >= 12 ? 1 : answer.length / 12;
    }
    default:
      return spent >= plannedSeconds * 0.5 ? 1 : spent / plannedSeconds;
  }
}

/** How much a step's quality is worth, from what the reader actually did. */
function stepQuality(step: CompletedStepLike): number {
  return stepEvidence(step);
}

/**
 * Build the Twin input a completed sitting represents.
 *
 * Every signal here is `estimated` provenance — the sitting implies these, the
 * reader did not say them — and the confidence is the step's own engagement
 * quality, so a skipped step contributes nothing.
 */
export function sessionTwinInput(
  completed: CompletedStepLike[],
  at: string,
  seed = "session",
  // Envelope attribution (adapter ignores it for the pipeline shape); callers
  // in production pass the real id, tests may omit it.
  userId = "",
): UnderstoodInput {
  // Built as universal human signals first (observed behaviour → estimated
  // provenance via the adapter), then adapted with sequential ids. Validity
  // stays 1 this round so numbers are byte-identical to the hand-built path.
  const humans: HumanSignal[] = [];
  for (const step of completed) {
    const quality = stepQuality(step);
    if (quality <= 0) continue;
    const params = (step.params ?? {}) as Record<string, unknown>;
    const widgetId = typeof params.widgetId === "string" ? params.widgetId : null;
    const widget = widgetId ? getStepWidget(widgetId) : null;
    const minutes = Math.max(0, (step.durationSeconds ?? 0) / 60);

    const generated = generateWidgetSignals(
      { widgetId: widgetId ?? step.kind, family: widget?.family ?? "stillness", engine: widget?.engine ?? "observation" },
      { qualityScore: quality, durationMinutes: minutes },
    );
    for (const signal of generated) {
      humans.push({
        userId,
        source: "session",
        timestamp: at,
        signalType: `${step.kind}:${signal.dimension}`,
        dimension: DIMENSION_DOMAIN[signal.dimension] ?? "practice",
        confidence: signal.confidence,
        evidenceType: "behaviour",
        // Session-derived estimates discount slightly: the sitting happened
        // (behaviour is reliable), but what it SAYS about a capacity is the
        // impact bridge's inference, not the reader's report.
        validity: 0.85,
        evidence: [step.title ?? step.kind],
      });
    }
  }

  const signals: Signal[] = toIntelligenceSignals(humans).map((s, i) => ({
    id: `sig_${i}`,
    domain: s.domain!,
    construct: s.construct!,
    provenance: s.provenance!,
    confidence: s.confidence!,
    evidence: s.evidence ?? [],
    observedAt: s.observedAt!,
  }));

  return {
    id: `session_${seed}_${at}`,
    modality: "session",
    source: "session",
    occurredAt: at,
    ingestedAt: at,
    raw: null,
    summary: `${completed.length} steps`,
    entities: [],
    signals,
    relationships: [],
    informsConcepts: Array.from(new Set(signals.map((signal) => signal.domain))),
    issues: [],
  };
}

/** True when a sitting produced anything the Twin can learn from. */
export function sessionInputIsInformative(input: UnderstoodInput): boolean {
  return input.signals.length > 0;
}
/**
 * personalAnalytics.ts — the 10 personal analytics layers (F26).
 *
 * One pure builder over the UserMatrix + Unified State Vector + outcomes:
 * state, development, mirror, pattern, energy, life, practice, outcome,
 * witness, integration. Every layer says what it knows and stays null when
 * there is no evidence.
 */
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";
import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import { computeOutcomeLift } from "@/lib/governance/outcomeLift";
import { witnessQuality } from "@/lib/consciousness/consciousnessV3";

export type AnalyticsLayerId =
  | "state"
  | "development"
  | "mirror"
  | "pattern"
  | "energy"
  | "life"
  | "practice"
  | "outcome"
  | "witness"
  | "integration";

export interface AnalyticsLayer {
  id: AnalyticsLayerId;
  label: string;
  headline: string;
  value: number | string | null;
}

export interface AnalyticsInput {
  matrix: UserMatrix;
  state: UnifiedStateVector;
  outcomes: readonly OutcomeRecord[];
}

export function buildAnalyticsLayers(input: AnalyticsInput): AnalyticsLayer[] {
  const { matrix, state, outcomes } = input;
  const lift = computeOutcomeLift(outcomes);
  const witness = witnessQuality(state.witness);
  const weakest = state.weakestDimensions[0] ?? null;
  const activePractices = matrix.practices.filter((p) => p.level > 0);
  const stressed = matrix.lifeDomains.filter((d) => d.stressed);

  return [
    {
      id: "state",
      label: "State",
      headline: state.energy ? `Energy ${state.energy}` : "No current state reading",
      value: state.energy ?? null,
    },
    {
      id: "development",
      label: "Development",
      headline:
        state.vLevel !== null ? `V-Level ${state.vLevel} · H-Level ${state.hLevel ?? "—"}` : "Not enough evidence for V-Level",
      value: state.vLevel,
    },
    {
      id: "mirror",
      label: "Mirror",
      headline:
        state.salience.length > 0
          ? `Top priority: ${state.salience[0].id}`
          : "No priority mirror yet",
      value: state.salience[0]?.score ?? null,
    },
    {
      id: "pattern",
      label: "Pattern",
      headline: state.loops.length > 0 ? `${state.loops.length} active loop(s)` : "No active loops",
      value: state.loops.length,
    },
    {
      id: "energy",
      label: "Energy",
      headline: `Life stress ${Math.round(state.lifeStress * 100)}%`,
      value: state.lifeStress,
    },
    {
      id: "life",
      label: "Life",
      headline: stressed.length > 0 ? `Stressed: ${stressed.map((d) => d.label).join(", ")}` : "No stressed life domains",
      value: stressed.length,
    },
    {
      id: "practice",
      label: "Practice",
      headline: activePractices.length > 0 ? `${activePractices.length} active practice(s)` : "No practice levels yet",
      value: activePractices.length,
    },
    {
      id: "outcome",
      label: "Outcome",
      headline:
        lift.lift !== null
          ? `Outcome lift ${lift.lift > 0 ? "+" : ""}${lift.lift} (${lift.direction})`
          : `${lift.sessions} outcome record(s) — not enough for lift`,
      value: lift.lift,
    },
    {
      id: "witness",
      label: "Witness",
      headline: `Witness quality ${Math.round(witness.quality * 100)}% (${witness.band})`,
      value: witness.quality,
    },
    {
      id: "integration",
      label: "Integration",
      headline: weakest
        ? `Weakest: ${weakest.label ?? weakest.key} at ${weakest.level ?? "—"}/10`
        : "No measured dimension yet",
      value: weakest?.level ?? null,
    },
  ];
}

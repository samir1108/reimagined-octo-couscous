/**
 * guideContextPack.ts — G1 of the Guide 100× plan.
 *
 * Builds one compact, citable context pack for the Guide from the Unified
 * State Vector + UserMatrix + knowledge retrieval. The guide prompt can include
 * `prompt` directly; the UI can render citations / priority mirrors.
 */
import type { UserMatrix } from "@/lib/user/userMatrix";
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";
import { retrieveKnowledge } from "@/lib/knowledge/universalGraph";

export interface GuideContextPack {
  generatedAt: string;
  vLevel: number | null;
  hLevel: number | null;
  energy: "low" | "medium" | "high" | null;
  topMirrors: Array<{ id: string; score: number; reasons: string[] }>;
  loops: string[];
  lifeStress: number;
  weakest: Array<{ key: string; label?: string; level: number | null }>;
  witness: { stability: number; depth: number; gap: number };
  citations: Array<{ slug: string; title: string }>;
  concepts: string[];
  evidenceCategories: string[];
  /** Compact prompt block ready to inject into the guide. */
  prompt: string;
}

export interface GuideContextPackInput {
  matrix: UserMatrix;
  state: UnifiedStateVector;
  /** The user's message or topic, used to retrieve citable knowledge. */
  message?: string | null;
}

export function buildGuideContextPack(input: GuideContextPackInput): GuideContextPack {
  const { matrix, state } = input;
  const retrieval = input.message ? retrieveKnowledge(input.message, { limit: 3 }) : null;
  const citations = (retrieval?.citations ?? []).slice(0, 3).map((c) => ({ slug: c.slug, title: c.title }));
  const concepts = (retrieval?.concepts ?? []).slice(0, 3).map((c) => c.label);
  const evidenceCategories = retrieval?.evidenceCategories ?? [];
  const topMirrors = state.salience.slice(0, 3).map((s) => ({ id: s.id, score: s.score, reasons: [...s.reasons] }));
  const weakest = state.weakestDimensions.slice(0, 3).map((d) => ({ key: d.key, label: d.label, level: d.level }));

  const lines: string[] = [];
  lines.push(
    `READER STATE: V-Level ${state.vLevel ?? "?"} · H-Level ${state.hLevel ?? "?"} · energy ${state.energy ?? "?"}`,
  );
  if (topMirrors.length > 0) {
    lines.push(`PRIORITY: ${topMirrors.map((m) => `${m.id} (${m.reasons.join(", ")})`).join(" | ")}`);
  }
  if (state.loops.length > 0) lines.push(`LOOPS: ${state.loops.join(", ")}`);
  if (weakest.length > 0) {
    lines.push(`WEAK DIMENSIONS: ${weakest.map((w) => `${w.label ?? w.key} ${w.level ?? "?"}/10`).join(", ")}`);
  }
  lines.push(
    `WITNESS: stability ${Math.round(state.witness.stability * 100)}% · depth ${Math.round(state.witness.depth * 100)}% · gap ${Math.round(state.witness.gap * 100)}%`,
  );
  lines.push(`LIFE STRESS: ${Math.round(state.lifeStress * 100)}%`);
  if (citations.length > 0) {
    lines.push(
      `KNOWLEDGE: ${citations.map((c) => `"${c.title}"${evidenceCategories.length ? ` (${evidenceCategories.join("/")})` : ""}`).join(", ")}`,
    );
  } else {
    lines.push("KNOWLEDGE: no matching source — say so instead of inventing.");
  }

  return {
    generatedAt: matrix.generatedAt,
    vLevel: state.vLevel,
    hLevel: state.hLevel,
    energy: state.energy,
    topMirrors,
    loops: [...state.loops],
    lifeStress: state.lifeStress,
    weakest,
    witness: state.witness,
    citations,
    concepts,
    evidenceCategories,
    prompt: lines.join("\n"),
  };
}

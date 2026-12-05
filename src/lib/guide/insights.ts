// INSIGHT ENGINE — extracts what a completed exploration discovered, strictly
// from what the user actually said. Never manufactures breakthroughs; every
// insight carries its evidence so the user can verify or reject it (spec §11).

import { getModality } from "./modalities";
import type { InsightDraft, SessionPlan } from "./types";

export interface ExtractInput {
  plan: SessionPlan;
  /** The conversation, in order. */
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

/** The user's own longest substantive answer — the raw material of insight. */
function keyUserAnswers(messages: ExtractInput["messages"], max = 3): string[] {
  return messages
    .filter((m) => m.role === "user" && m.content.trim().length > 12 && !m.content.startsWith("(practice"))
    .sort((a, b) => b.content.length - a.content.length)
    .slice(0, max)
    .map((m) => m.content.trim());
}

function truncate(s: string, max = 160): string {
  const clean = s.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Build the insight draft. The statement is phrased from the user's material —
 * when the material is thin, the draft becomes a question (an invitation),
 * not a fabricated discovery.
 */
export function extractInsights(input: ExtractInput): InsightDraft {
  const modality = getModality(input.plan.modalityId);
  const answers = keyUserAnswers(input.messages);
  const evidence = answers.map((a) => truncate(a));

  let statement: string;
  if (answers.length === 0) {
    statement = `You spent a few minutes with "${input.plan.title}" — even a short visit counts.`;
  } else if (answers.length === 1) {
    statement = `In this exploration of "${input.plan.title}", you named: "${truncate(answers[0], 120)}"`;
  } else {
    statement = `Across "${input.plan.title}", you kept returning to: "${truncate(answers[0], 120)}"`;
  }

  const explanation = modality
    ? modality.insight.explore
    : "Explorations build the capacity to notice — this one is a step in that direction.";

  return {
    statement,
    explanation,
    evidence,
    carry: modality?.insight.carry,
    nextModalityId: modality?.insight.next,
    status: "draft",
  };
}

/** Plain-language note about what the AI is and is not asserting (spec §9). */
export function insightProvenanceNote(): string {
  return "This summary is built only from your own words in this session. It is an invitation to reconsider — not a conclusion about you.";
}
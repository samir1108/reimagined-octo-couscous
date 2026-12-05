// EXPLORATION STRATEGY SELECTION — decides WHICH modality, which interaction,
// which yoga path, and how deep to go — before the AI says anything.
// All choices are suggestions; the user can always redirect.

import { EXPLORATION_MODALITIES, getModality, modalityArc } from "./modalities";
import { intentFamily, understandIntent } from "./intent";
import type {
  ExplorationFamilyId,
  ExplorationStrategy,
  GuideContextBundle,
  GuideIntent,
  InteractionType,
  ModalitySpec,
  YogaPath,
} from "./types";
import { suggestDepthMode, type DepthMode } from "@/lib/personalizationEngine/types";

/** Map an emotion tag to its emotional-family entry modality. */
const EMOTION_MODALITY: Record<string, string> = {
  anger: "emo_anger",
  fear: "emo_fear",
  anxiety: "emo_anxiety",
  sadness: "emo_sadness",
  jealousy: "emo_jealousy",
  guilt: "emo_guilt",
  shame: "emo_shame",
  loneliness: "emo_loneliness",
  overwhelm: "emo_regulation",
  confusion: "emo_needs",
};

/** Yoga-path selection from the user's situation (spec §5) — suggestions, not labels. */
function suggestYogaPath(
  family: ExplorationFamilyId,
  text: string,
  ctx: GuideContextBundle,
): YogaPath {
  if (ctx.yogaAffinity) return ctx.yogaAffinity;
  if (/(overthink|scattered|can't focus|mind won't stop|racing|chatter)/.test(text)) return "raja";
  if (/(attach|clinging|can't let go|holding on|identity|who am i)/.test(text)) return "jnana";
  if (/(numb|disconnected|closed|alone|lonely|grateful|gratitude|love)/.test(text)) return "bhakti";
  if (/(lost|direction|meaningless|pointless|stuck|purpose|serve)/.test(text)) return "karma";
  switch (family) {
    case "observation":
      return "raja";
    case "self_inquiry":
      return "jnana";
    case "emotional":
      return "bhakti";
    case "shadow":
      return "jnana";
    case "wisdom":
      return "jnana";
    default:
      return "raja";
  }
}

/** Interaction override from content — e.g. a relationship story maps better than chat. */
function suggestInteraction(family: ExplorationFamilyId, text: string): InteractionType {
  if (/(friend|partner|relationship|between us|colleague|boss|mother|father|they always)/.test(text)) {
    return "relationship_map";
  }
  if (/(should i|which option|decide|decision|choice between|either)/.test(text)) return "decision";
  if (/(breath|breathe|breathing|panic|calm down)/.test(text)) return "breath";
  if (/(body|tension|shoulders|stomach|chest|sensations)/.test(text)) return "body_awareness";
  if (/(write|journal|letter|never told|unsaid)/.test(text)) return "journaling";
  if (/(part of me|two sides|voices|conflicted|torn)/.test(text)) return "choices";
  if (/(belief|assume|rule|can't because|i'm not the kind)/.test(text)) return "belief_exploration";
  if (/(thought loop|inner dialogue|constant thinking|stuck in my head)/.test(text)) return "thought_map";
  switch (family) {
    case "emotional":
      return "guided_inquiry";
    case "shadow":
      return "guided_inquiry";
    case "self_inquiry":
      return "guided_inquiry";
    case "wisdom":
      return "wisdom";
    default:
      return "observation";
  }
}

/** Score modalities against the user's text via their entry signals. */
function scoreModalities(text: string): Array<{ modality: ModalitySpec; score: number; matched?: string }> {
  const t = " " + text.toLowerCase().replace(/\s+/g, " ") + " ";
  return EXPLORATION_MODALITIES.map((modality) => {
    let score = 0;
    let matched: string | undefined;
    for (const signal of modality.signals) {
      if (t.includes(signal)) {
        score += signal.length > 6 ? 1 : 0.5;
        if (!matched || signal.length > matched.length) matched = signal;
      }
    }
    return { modality, score, matched };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function reasonFor(
  modality: ModalitySpec,
  matched: string | undefined,
  ctx: GuideContextBundle,
): string {
  if (matched) {
    return `This fits what you brought — "${matched}" is something we can look at directly.`;
  }
  const thread = ctx.openThreads?.[0];
  if (thread) {
    return `A natural next step with what you're already exploring: "${thread.question}".`;
  }
  return `A calm place to begin with what you're carrying.`;
}

export interface SelectionInput {
  /** The user's opening message (may be empty when browsing). */
  text?: string;
  /** Pre-computed intent (computed internally when absent). */
  intent?: GuideIntent;
  ctx: GuideContextBundle;
  /** User pinned a family (from the Explore grid). */
  family?: ExplorationFamilyId;
  /** User pinned a specific modality (from the browser). */
  modalityId?: string;
}

/** Choose the exploration strategy. Deterministic; explainable; never a score exposed. */
export function selectExploration(input: SelectionInput): ExplorationStrategy {
  const { text = "", ctx } = input;
  const intent = input.intent ?? understandIntent(text);
  const family = input.family ?? intentFamily(intent);

  // 1. Direct modality choice (user pinned).
  // 2. Strong signal match in the text.
  // 3. Family + emotion mapping.
  // 4. Family default.
  let modality: ModalitySpec | undefined = input.modalityId ? getModality(input.modalityId) : undefined;
  let matched: string | undefined;

  if (!modality) {
    const ranked = scoreModalities(text);
    if (ranked.length > 0) {
      modality = ranked[0].modality;
      matched = ranked[0].matched;
    }
  }
  if (!modality) {
    for (const tag of intent.emotions) {
      const id = EMOTION_MODALITY[tag];
      if (id) { modality = getModality(id); break; }
    }
  }
  if (!modality) {
    // Family default: first modality of the family.
    modality = EXPLORATION_MODALITIES.find((m) => m.family === family);
  }
  if (!modality) {
    modality = EXPLORATION_MODALITIES[0];
  }

  // Crisis never routes into deep inquiry — it routes toward steadiness.
  if (intent.safety === "crisis") {
    modality = getModality("emo_regulation") ?? modality;
  }

  const depth: DepthMode = suggestDepthMode({
    sessionsCount: ctx.totalSessions ?? 0,
    lastFeedback: undefined,
    userOverwhelmed: ctx.userOverwhelmed,
  });
  const minutes = (depth === "arrive"
    ? Math.min(modality.minutes, 3)
    : modality.minutes) as ExplorationStrategy["minutes"];

  // Alternates: same family first, then other strong signal matches, minus chosen.
  const ranked = scoreModalities(text);
  const alternates: ExplorationStrategy["alternatives"] = [];
  const pushAlt = (id: string, why: string) => {
    const alt = getModality(id);
    if (alt && alt.id !== modality!.id && alternates.length < 3 && !alternates.some((a) => a.modalityId === id)) {
      alternates.push({ modalityId: alt.id, name: alt.name, reason: why });
    }
  };
  ranked.forEach((r) => pushAlt(r.modality.id, `Also tied to what you said — "${r.matched}".`));
  EXPLORATION_MODALITIES.filter((m) => m.family === modality!.family).forEach((m) =>
    pushAlt(m.id, `Another way into ${m.family.replace("_", " ")}.`),
  );

  return {
    modalityId: modality.id,
    family: modality.family,
    interaction: suggestInteraction(modality.family, text),
    yogaPath: suggestYogaPath(modality.family, text, ctx),
    minutes,
    depth,
    reason: reasonFor(modality, matched, ctx),
    alternatives: alternates,
  };
}

/** Suggestion ordering for "Suggested for this moment" — newest meaning first. */
export function rankSuggestions(ctx: GuideContextBundle): ExplorationStrategy[] {
  const strategies: ExplorationStrategy[] = [];
  const recent = new Set(ctx.recentModalityIds ?? []);

  const openThread = ctx.openThreads?.[0];
  if (openThread) {
    strategies.push(selectExploration({ text: openThread.question, intent: undefined, ctx }));
  }
  const discovery = ctx.discoveries?.[0];
  if (discovery) {
    strategies.push(selectExploration({ text: discovery.statement, ctx }));
  }
  const goal = ctx.goals?.[0];
  if (goal) {
    strategies.push(selectExploration({ text: goal.goal, ctx }));
  }
  // A fresh observation-based suggestion for the current slot.
  const slotSeed: Record<string, string> = {
    morning: "How am I starting the day — body, breath, mood?",
    midday: "What has my attention been on?",
    evening: "What moved me today?",
    night: "What is still circling in me?",
  };
  if (ctx.slot && ctx.slot !== "general") {
    strategies.push(selectExploration({ text: slotSeed[ctx.slot] ?? "", ctx }));
  }
  strategies.push(selectExploration({ text: "", ctx, family: "observation", modalityId: "obs_thought" }));

  // Deduplicate, penalise recently used, keep order stable.
  const seen = new Set<string>();
  return strategies
    .filter((s) => (seen.has(s.modalityId) ? false : (seen.add(s.modalityId), true)))
    .sort((a, b) => Number(recent.has(a.modalityId)) - Number(recent.has(b.modalityId)))
    .slice(0, 3);
}

/** Yoga-path rationale shown in the UI — always a suggestion. */
export const YOGA_PATH_LABEL: Record<YogaPath, { name: string; hint: string }> = {
  raja: { name: "Rāja Yoga", hint: "attention, concentration, meditation, observation" },
  jnana: { name: "Jñāna Yoga", hint: "self-inquiry, discrimination, understanding" },
  bhakti: { name: "Bhakti Yoga", hint: "devotion, gratitude, surrender, love" },
  karma: { name: "Karma Yoga", hint: "action, responsibility, service, non-attachment" },
};

export { modalityArc };
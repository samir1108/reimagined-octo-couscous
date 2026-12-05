import type { ArcPhase, ExplorationFamilyId, ModalitySpec } from "./types";
import { OBSERVATION_MODALITIES } from "./modalities.observation";
import { SELF_INQUIRY_MODALITIES } from "./modalities.inquiry";
import { EMOTIONAL_MODALITIES } from "./modalities.emotional";
import { SHADOW_MODALITIES } from "./modalities.shadow";
import { WISDOM_MODALITIES } from "./modalities.wisdom";

/** The full exploration universe — one registry, one engine, no disconnected pages. */
export const EXPLORATION_MODALITIES: ModalitySpec[] = [
  ...OBSERVATION_MODALITIES,
  ...SELF_INQUIRY_MODALITIES,
  ...EMOTIONAL_MODALITIES,
  ...SHADOW_MODALITIES,
  ...WISDOM_MODALITIES,
];

/** Default arcs per family. A modality may override with its own arc. */
const FAMILY_ARCS: Record<ExplorationFamilyId, ArcPhase[]> = {
  observation: [
    { phase: "arrive", goal: "Settle and establish what is happening now, without fixing it.", weight: 1 },
    { phase: "surface", goal: "Name the experience concretely — the thought, feeling, or sensation.", weight: 2 },
    { phase: "observe", goal: "Watch its behaviour: does it stay, move, repeat, demand?", weight: 2 },
    { phase: "meaning", goal: "Notice what one honest observation implies — offered as a question, not a verdict.", weight: 1.5 },
  ],
  self_inquiry: [
    { phase: "arrive", goal: "Settle; make the question live rather than academic.", weight: 1 },
    { phase: "surface", goal: "Name what is being examined — the I, the thought, the awareness.", weight: 1.5 },
    { phase: "investigate", goal: "Probe with one question at a time; follow the user's answer, not the script.", weight: 2.5 },
    { phase: "rest", goal: "Rest in whatever is found or not found — no conclusion is forced.", weight: 2 },
  ],
  emotional: [
    { phase: "arrive", goal: "Slow down; let the user feel accompanied before anything is asked.", weight: 1.2 },
    { phase: "surface", goal: "Name the emotion and where it lives, in their words.", weight: 1.5 },
    { phase: "accompany", goal: "Stay with it — understand what it wants, what it guards.", weight: 2.5 },
    { phase: "meaning", goal: "Gently connect it to a need, belief or boundary — as a hypothesis.", weight: 1.3 },
  ],
  shadow: [
    { phase: "arrive", goal: "Establish safety; make clear nothing here is a diagnosis.", weight: 1 },
    { phase: "surface", goal: "Describe the pattern concretely and non-judgmentally.", weight: 1.5 },
    { phase: "hypothesise", goal: "Offer one possible explanation and invite the user to test it.", weight: 2 },
    { phase: "experiment", goal: "Design one small, reversible experiment.", weight: 1.5 },
  ],
  wisdom: [
    { phase: "arrive", goal: "Ground the question in the user's actual situation.", weight: 1 },
    { phase: "surface", goal: "Surface their existing view — what they already believe about it.", weight: 1.2 },
    { phase: "contemplate", goal: "Bring one relevant concept, clearly marked as tradition or science, into their situation.", weight: 2.5 },
    { phase: "integrate", goal: "Ask what would change if it were true — and let them decide.", weight: 1.3 },
  ],
};

export function familyArc(family: ExplorationFamilyId): ArcPhase[] {
  return FAMILY_ARCS[family];
}

export function getModality(id: string): ModalitySpec | undefined {
  return EXPLORATION_MODALITIES.find((m) => m.id === id);
}

export function modalitiesByFamily(family: ExplorationFamilyId): ModalitySpec[] {
  return EXPLORATION_MODALITIES.filter((m) => m.family === family);
}

export function modalityArc(m: ModalitySpec): ArcPhase[] {
  return m.arc && m.arc.length > 0 ? m.arc : FAMILY_ARCS[m.family];
}
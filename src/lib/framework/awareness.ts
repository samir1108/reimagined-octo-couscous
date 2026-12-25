/**
 * awareness.ts — the Recursive Awareness engine, Neti Neti protocol and the
 * self-inquiry dialogue sequence.
 *
 * `assessMetaAwareness(text)` reads a piece of reflection for witness
 * language (noticing, returning, observing) versus identification language
 * (I am / always / never / can't). It is a deterministic text heuristic that
 * points to how experience is being held — never a score of the person.
 */

export type AwarenessLevelId = "identified" | "noticing" | "observing" | "witnessing";

export const AWARENESS_LEVELS: Array<{ id: AwarenessLevelId; label: string; range: [number, number] }> = [
  { id: "identified", label: "Identified", range: [0, 2] },
  { id: "noticing", label: "Noticing", range: [2, 4.5] },
  { id: "observing", label: "Observing", range: [4.5, 7] },
  { id: "witnessing", label: "Witnessing", range: [7, 10.1] },
];

const WITNESS_MARKERS = [
  "i noticed",
  "i observe",
  "i observed",
  "i watched",
  "watching",
  "noticing",
  "witness",
  "i see that",
  "i caught myself",
  "aware of",
  "aware that",
];
const RETURN_MARKERS = ["came back", "returned", "return to", "brought attention back", "came to the breath"];
const INQUIRY_MARKERS = ["who am i", "what is this", "to whom", "i wonder", "asked myself"];
const IDENTIFICATION_MARKERS = [
  "i am ",
  "i'm ",
  "i always",
  "i never",
  "i need",
  "i can't",
  "i cant",
  "i hate",
  "i'm such",
  "that's just who i am",
  "i feel like i am",
];

export interface MetaAwarenessAssessment {
  /** 0–10 heuristic: witness/return/inquiry language minus identification. */
  metaScore: number;
  level: AwarenessLevelId;
  levelLabel: string;
  witnessHits: number;
  returnHits: number;
  inquiryHits: number;
  identificationHits: number;
  markers: {
    witness: string[];
    return: string[];
    inquiry: string[];
    identification: string[];
  };
  words: number;
  note: string;
}

export const META_AWARENESS_NOTE =
  "A language heuristic on one reflection — not a measurement of consciousness or of the person.";

function hits(text: string, markers: string[]): string[] {
  return markers.filter((marker) => text.includes(marker));
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function awarenessLevelFor(score: number): { id: AwarenessLevelId; label: string } {
  const level = AWARENESS_LEVELS.find((l) => score >= l.range[0] && score < l.range[1]) ?? AWARENESS_LEVELS[0];
  return { id: level.id, label: level.label };
}

export function assessMetaAwareness(text: string): MetaAwarenessAssessment {
  const lower = (text ?? "").toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean).length;
  const witness = hits(lower, WITNESS_MARKERS);
  const returned = hits(lower, RETURN_MARKERS);
  const inquiry = hits(lower, INQUIRY_MARKERS);
  const identification = hits(lower, IDENTIFICATION_MARKERS);

  const raw = witness.length * 1.2 + returned.length * 1.5 + inquiry.length * 1.0 - identification.length * 0.9;
  const volume = Math.max(1, words / 20);
  const metaScore = Math.round(clamp(raw / volume, 0, 10) * 10) / 10;
  const level = awarenessLevelFor(metaScore);

  return {
    metaScore,
    level: level.id,
    levelLabel: level.label,
    witnessHits: witness.length,
    returnHits: returned.length,
    inquiryHits: inquiry.length,
    identificationHits: identification.length,
    markers: { witness, return: returned, inquiry, identification },
    words,
    note: META_AWARENESS_NOTE,
  };
}

// ── Neti Neti protocol ───────────────────────────────────────────────────────

export interface NetiNetiLayer {
  id: string;
  label: string;
  negation: string;
  prompt: string;
  residue: string;
}

export const NETI_NETI_LAYERS: NetiNetiLayer[] = [
  { id: "body", label: "The body", negation: "Not this body", prompt: "Notice the body you call 'mine'. Is the body aware, or is the body seen?", residue: "What is aware of the body?" },
  { id: "breath", label: "The breath", negation: "Not this breath", prompt: "Watch one breath come and go. The breath changes; what does not?", residue: "What remains when the breath is set aside?" },
  { id: "sensations", label: "Sensations", negation: "Not these sensations", prompt: "Name one sensation. It appears, peaks, and leaves.", residue: "What is present through all sensations?" },
  { id: "thoughts", label: "Thoughts", negation: "Not these thoughts", prompt: "Let the next thought arrive. You are aware of it — so it is not you.", residue: "What is aware of the thought?" },
  { id: "emotions", label: "Emotions", negation: "Not these emotions", prompt: "Let a feeling be named. See that it is known before it is named.", residue: "What knows the feeling?" },
  { id: "roles", label: "Roles & identity", negation: "Not these roles", prompt: "Recall three roles you play. They change across the day.", residue: "Who is the same through all roles?" },
  { id: "knower", label: "The knower", negation: "Not even this knower", prompt: "Rest in the awareness you have been pointing at. It has no shape to grasp.", residue: "What is left?" },
];

export function netiNetiSequence(): NetiNetiLayer[] {
  return NETI_NETI_LAYERS;
}

// ── Self-inquiry dialogue sequence ──────────────────────────────────────────

export interface SelfInquiryStage {
  stage: number;
  title: string;
  question: string;
  guidance: string;
}

export const SELF_INQUIRY_SEQUENCE: SelfInquiryStage[] = [
  { stage: 1, title: "The question", question: "Who am I?", guidance: "Ask once, slowly, then wait. Do not answer from memory." },
  { stage: 2, title: "The thought", question: "Who is aware of this thought?", guidance: "Catch one thought. Ask who is aware of it." },
  { stage: 3, title: "The feeling", question: "Who is aware of this feeling?", guidance: "Let one feeling be here. It is known — by what?" },
  { stage: 4, title: "The body", question: "Who is aware of this body?", guidance: "Feel the body's weight and warmth. The body is an object of awareness." },
  { stage: 5, title: "The I-thought", question: "Where does the 'I' thought arise from?", guidance: "Notice the sense of 'I' before any story attaches to it." },
  { stage: 6, title: "The residue", question: "What remains when nothing is answered?", guidance: "Let the question dissolve. Rest in what is still present." },
];

export function selfInquirySequence(): SelfInquiryStage[] {
  return SELF_INQUIRY_SEQUENCE;
}

export const RECURSIVE_AWARENESS_NOTE =
  "The loop closes when awareness notices itself noticing. These prompts point; they do not prove.";

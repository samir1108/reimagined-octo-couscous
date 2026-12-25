/**
 * observation.ts — the Observation assessment (the "lost science").
 *
 * Eight self-report questions on noticing, mapped to eight dimensions of the
 * observational faculty. Scores are 0–10 self-reports — never a measurement of
 * consciousness. The result shows which noticing capacity is strongest and
 * which is asking for practice.
 */

export type ObservationDimId =
  | "sensory"
  | "thought"
  | "emotion"
  | "body"
  | "attentionReturn"
  | "observer"
  | "openness"
  | "honesty";

export const OBSERVATION_DIMENSIONS: Array<{ id: ObservationDimId; label: string }> = [
  { id: "sensory", label: "Sensory noticing" },
  { id: "thought", label: "Thought noticing" },
  { id: "emotion", label: "Emotional recognition" },
  { id: "body", label: "Body awareness" },
  { id: "attentionReturn", label: "Attention return" },
  { id: "observer", label: "Observer stance" },
  { id: "openness", label: "Openness to the unpleasant" },
  { id: "honesty", label: "Self-honesty" },
];

export const OBSERVATION_LIKERT_LABELS = ["Not at all", "Rarely", "Sometimes", "Often", "Almost always"] as const;

export interface ObservationQuestion {
  id: string;
  dim: ObservationDimId;
  prompt: string;
}

export const OBSERVATION_QUESTIONS: ObservationQuestion[] = [
  { id: "obs_sensory", dim: "sensory", prompt: "In an ordinary moment, I can notice a sound or texture before naming it." },
  { id: "obs_thought", dim: "thought", prompt: "I can catch a thought as it appears, rather than only after it has carried me away." },
  { id: "obs_emotion", dim: "emotion", prompt: "I can name an emotion while I am still feeling it." },
  { id: "obs_body", dim: "body", prompt: "I notice tension or ease in the body before it becomes pain or fatigue." },
  { id: "obs_return", dim: "attentionReturn", prompt: "When attention wanders, I notice it and come back without self-criticism." },
  { id: "obs_observer", dim: "observer", prompt: "There are moments when I can watch an experience without being it." },
  { id: "obs_openness", dim: "openness", prompt: "I can let an unpleasant experience be there without immediately fixing or judging it." },
  { id: "obs_honesty", dim: "honesty", prompt: "I am willing to notice things about myself I would rather not see." },
];

export type ObservationBandId = "beginning" | "developing" | "steady" | "deep";

export interface ObservationDimensionScore {
  id: ObservationDimId;
  label: string;
  /** 0–10 self-report, or null when unanswered. */
  score: number | null;
}

export interface ObservationResult {
  overall: number | null;
  band: ObservationBandId | null;
  bandLabel: string;
  dimensions: ObservationDimensionScore[];
  answered: number;
  total: number;
  strongest: ObservationDimId | null;
  askingForPractice: ObservationDimId | null;
  note: string;
}

export const OBSERVATION_NOTE =
  "Self-report only — this is not a measurement of consciousness and not a clinical assessment.";

const BANDS: Array<{ id: ObservationBandId; label: string; max: number }> = [
  { id: "beginning", label: "Beginning", max: 3 },
  { id: "developing", label: "Developing", max: 5.5 },
  { id: "steady", label: "Steady", max: 7.5 },
  { id: "deep", label: "Deep", max: 10.01 },
];

export function observationBand(score: number): { id: ObservationBandId; label: string } {
  const band = BANDS.find((b) => score < b.max) ?? BANDS[BANDS.length - 1];
  return { id: band.id, label: band.label };
}

/**
 * Score the observation assessment. `answers` maps question id → 0..4 (index
 * into OBSERVATION_LIKERT_LABELS). Unanswered questions are excluded, not
 * counted as zero.
 */
export function scoreObservationAssessment(answers: Record<string, number>): ObservationResult {
  const byDim = new Map<ObservationDimId, number>();
  let answered = 0;

  const dimensions: ObservationDimensionScore[] = OBSERVATION_DIMENSIONS.map((dim) => {
    const question = OBSERVATION_QUESTIONS.find((q) => q.dim === dim.id);
    const raw = question ? answers[question.id] : undefined;
    if (raw === undefined || !Number.isFinite(Number(raw))) {
      return { id: dim.id, label: dim.label, score: null };
    }
    const value = Math.max(0, Math.min(4, Number(raw)));
    answered += 1;
    const score = Math.round((value / 4) * 10 * 10) / 10;
    byDim.set(dim.id, score);
    return { id: dim.id, label: dim.label, score };
  });

  if (answered === 0) {
    return {
      overall: null,
      band: null,
      bandLabel: "Not yet answered",
      dimensions,
      answered: 0,
      total: OBSERVATION_QUESTIONS.length,
      strongest: null,
      askingForPractice: null,
      note: OBSERVATION_NOTE,
    };
  }

  const scored = dimensions.filter((d): d is ObservationDimensionScore & { score: number } => d.score !== null);
  const overall = Math.round((scored.reduce((sum, d) => sum + d.score, 0) / scored.length) * 10) / 10;
  const band = observationBand(overall);
  const strongest = scored.reduce((best, d) => (d.score > best.score ? d : best), scored[0]);
  const weakest = scored.reduce((worst, d) => (d.score < worst.score ? d : worst), scored[0]);

  return {
    overall,
    band: band.id,
    bandLabel: band.label,
    dimensions,
    answered,
    total: OBSERVATION_QUESTIONS.length,
    strongest: answered === OBSERVATION_DIMENSIONS.length ? strongest.id : null,
    askingForPractice: answered === OBSERVATION_DIMENSIONS.length ? weakest.id : null,
    note: OBSERVATION_NOTE,
  };
}

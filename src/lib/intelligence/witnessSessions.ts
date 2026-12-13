/**
 * witnessSessions.ts — record what the reader actually observed.
 *
 * The finding: this feature is *built and orphaned*, not unimplemented.
 *
 *   - `WitnessReflection.tsx` (301 lines) collects exactly the table's columns:
 *     thoughts, emotions, body sensations, head/heart/gut notes, a 1–5 rating
 *     and a standout moment. It has an `onSave` prop.
 *   - `MindMap.tsx` reads that exact shape back and counts tag frequencies.
 *   - `witness_sessions` has existed since the first migration with a
 *     service-role insert policy.
 *
 * But `WitnessReflection` has **no importers at all** — nothing renders it —
 * and `onSave` is never wired to the table. So a reader completes a witness
 * sitting, gets a chat, and the observation they were asked for is discarded.
 *
 * This module is the missing writer. It deliberately does *not* invent values:
 * every field comes from the reader's own submission. The capability readings
 * derived below describe what the reader **reported noticing**, which is a
 * different and weaker claim than measuring their attention — and the note in
 * each reading says so.
 */

/** The shape `WitnessReflection` already produces. */
export interface WitnessSessionData {
  sessionId: string;
  date: string;
  durationMinutes: number;
  thoughtsObserved: string;
  emotionsFelt: string;
  bodySensations: string;
  headNotes: string;
  heartNotes: string;
  gutNotes: string;
  overallRating: number;
  anythingStandOut: string;
}

export interface WitnessRow {
  user_id: string;
  session_id: string | null;
  session_date: string;
  duration_minutes: number;
  emotions_felt: string | null;
  emotions_custom: string | null;
  body_sensations: string | null;
  body_custom: string | null;
  thoughts_observed: string | null;
  thoughts_custom: string | null;
  head_notes: string | null;
  heart_notes: string | null;
  gut_notes: string | null;
  overall_rating: number | null;
  standout_moment: string | null;
}

/** Split a tag list on commas, keeping the order and dropping blanks. */
function parseTags(value: string | undefined): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

function blank(value: string | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * Build the row the table expects. Pure, so a test can compare it without a
 * clock, and so the client and any edge function agree on the mapping.
 */
export function buildWitnessRow(
  data: WitnessSessionData,
  userId: string,
): WitnessRow {
  return {
    user_id: userId,
    session_id: data.sessionId && data.sessionId.trim() !== "" ? data.sessionId : null,
    session_date: data.date,
    duration_minutes: Math.max(0, Math.round(Number(data.durationMinutes) || 0)),
    emotions_felt: blank(data.emotionsFelt),
    emotions_custom: null,
    body_sensations: blank(data.bodySensations),
    body_custom: null,
    thoughts_observed: blank(data.thoughtsObserved),
    thoughts_custom: null,
    head_notes: blank(data.headNotes),
    heart_notes: blank(data.heartNotes),
    gut_notes: blank(data.gutNotes),
    overall_rating: clampRating(data.overallRating),
    standout_moment: blank(data.anythingStandOut),
  };
}

function clampRating(value: number | undefined): number | null {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(1, Math.min(5, Math.round(parsed)));
}

/**
 * A reading of how much a reader reported noticing.
 *
 * This is a self-report breadth score, not a measurement of attention. A
 * reader who selects fifteen emotion tags has reported noticing fifteen
 * emotions; it says nothing about whether they actually did. The note travels
 * with the number so a surface cannot present it as more than it is.
 */
export interface WitnessReading {
  capability: string;
  /** Distinct tags the reader marked. */
  reported: number;
  /** Free-text they wrote, which is a stronger signal than a tap. */
  written: boolean;
  /** 0–1. Reported tag breadth, capped; never a claim of accuracy. */
  score: number;
  note: string;
}

const CAPABILITY_NOTE =
  "Derived from what you marked in your reflection, not from measured attention.";

const TAG_BREADTH_CAP = 6;

function breadth(tags: string[], wrote: boolean): number {
  const tapped = Math.min(tags.length, TAG_BREADTH_CAP) / TAG_BREADTH_CAP;
  return wrote ? Math.min(1, tapped + 0.25) : tapped;
}

/** The ten observation capabilities, each read from the reader's own report. */
export function deriveWitnessReadings(data: WitnessSessionData): WitnessReading[] {
  const emotions = parseTags(data.emotionsFelt);
  const body = parseTags(data.bodySensations);
  const thoughts = parseTags(data.thoughtsObserved);
  const wroteText = [
    data.headNotes, data.heartNotes, data.gutNotes, data.anythingStandOut,
  ].some((value) => (value ?? "").trim().length > 0);

  const nothingSpecific = (value: string) => value.toLowerCase() === "nothing specific";

  return [
    {
      capability: "emotion_recognition",
      reported: emotions.filter((tag) => !nothingSpecific(tag)).length,
      written: wroteText,
      score: breadth(emotions.filter((tag) => !nothingSpecific(tag)), wroteText),
      note: CAPABILITY_NOTE,
    },
    {
      capability: "body_recognition",
      reported: body.filter((tag) => !nothingSpecific(tag)).length,
      written: wroteText,
      score: breadth(body.filter((tag) => !nothingSpecific(tag)), wroteText),
      note: CAPABILITY_NOTE,
    },
    {
      capability: "thought_recognition",
      reported: thoughts.filter((tag) => !nothingSpecific(tag)).length,
      written: wroteText,
      score: breadth(thoughts.filter((tag) => !nothingSpecific(tag)), wroteText),
      note: CAPABILITY_NOTE,
    },
    {
      capability: "meta_awareness",
      reported: [data.headNotes, data.heartNotes, data.gutNotes].filter((v) => (v ?? "").trim().length > 0).length,
      written: wroteText,
      score: breadth(
        [data.headNotes, data.heartNotes, data.gutNotes].filter((v) => (v ?? "").trim().length > 0),
        wroteText,
      ),
      note: CAPABILITY_NOTE,
    },
  ];
}

export interface WitnessSummary {
  sessions: number;
  /** How many sittings carried any reflection at all. */
  informative: number;
  topEmotions: Array<[string, number]>;
  topThoughts: Array<[string, number]>;
  topBody: Array<[string, number]>;
  averageRating: number | null;
}

const EMPTY_SUMMARY: WitnessSummary = {
  sessions: 0, informative: 0, topEmotions: [], topThoughts: [], topBody: [], averageRating: null,
};

/**
 * Count tag frequencies across a history, which is what `MindMap` renders.
 * Pure, so the same counting runs in the component, in a worker, or in a test.
 */
export function summarizeWitnessHistory(
  rows: Array<Pick<WitnessRow, "emotions_felt" | "thoughts_observed" | "body_sensations" | "overall_rating">>,
): WitnessSummary {
  if (!rows || rows.length === 0) return EMPTY_SUMMARY;

  const count = (key: "emotions_felt" | "thoughts_observed" | "body_sensations") => {
    const tally: Record<string, number> = {};
    for (const row of rows) {
      for (const tag of parseTags(row[key] ?? undefined)) tally[tag] = (tally[tag] || 0) + 1;
    }
    return Object.entries(tally)
      .filter(([tag]) => tag.toLowerCase() !== "nothing specific")
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5) as Array<[string, number]>;
  };

  const ratings = rows
    .map((row) => row.overall_rating)
    .filter((value): value is number => typeof value === "number" && value > 0);
  const informative = rows.filter((row) =>
    [row.emotions_felt, row.thoughts_observed, row.body_sensations].some((v) => (v ?? "").trim().length > 0),
  ).length;

  return {
    sessions: rows.length,
    informative,
    topEmotions: count("emotions_felt"),
    topThoughts: count("thoughts_observed"),
    topBody: count("body_sensations"),
    averageRating: ratings.length > 0
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 100) / 100
      : null,
  };
}

/** True when a sitting carried enough reflection to be worth keeping. */
export function isInformativeReflection(data: WitnessSessionData): boolean {
  return (
    parseTags(data.emotionsFelt).length > 0 ||
    parseTags(data.bodySensations).length > 0 ||
    parseTags(data.thoughtsObserved).length > 0 ||
    (data.anythingStandOut ?? "").trim().length > 0
  );
}
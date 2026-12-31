/**
 * journalIngest.ts — a journal entry becomes Twin evidence.
 *
 * A journal is the richest self-report a reader writes, and it was the one
 * source the Twin never read: entries were stored, analysed by a separate
 * subsystem, and invisible to the model that shapes sittings. That made the
 * companion's memory selective in exactly the wrong direction — it remembered
 * tap answers and forgot the words.
 *
 * The first pass is deliberately the deterministic lexicon, not a model: an
 * emotion word in the reader's own sentence, with the sentence as evidence.
 * Confidence stays modest, provenance is "reported", and the weight is small —
 * which is to say, this is a *possible* signal the Twin may hold, not a
 * conclusion it is asked to believe.
 */

import { extractEmotionSignals } from "@/data/journal/emotionLexicon";
import { supabase } from "@/lib/supabase";
import { toIntelligenceSignals, type HumanSignal } from "./humanSignal";
import { ingestInput, type RawInput } from "./ingest";
import type { SignalDomain } from "./signals";
import { updateTwin, type Twin } from "./twin";
import { mutateTwin } from "./twinStore";
import { writeHumanSignals } from "./observationStore";

/**
 * Emotion families are not intelligence domains. A fear-family word is evidence
 * about emotion (and, through the measurement matrix, about stress); a
 * confusion word is evidence about thought. Mapping them is the explicit,
 * reviewable step — the lexicon never claims a domain on its own.
 */
const FAMILY_TO_DOMAIN: Record<string, SignalDomain> = {
  fear: "emotion",
  sadness: "emotion",
  anger: "emotion",
  joy: "emotion",
  calm: "emotion",
  confusion: "thought",
  mixed: "thought",
};

/**
 * Extract the lexicon signals from a piece of writing, in the universal
 * HumanSignal shape. A lexicon hit is the reader's own word — self-report
 * evidence at full source validity; the modest confidence is the lexicon's.
 * Pure.
 */
export function journalSignals(
  text: string,
  userId: string,
  at = new Date().toISOString(),
  source = "journal",
): HumanSignal[] {
  if (!text || text.trim().length < 2) return [];
  return extractEmotionSignals(text).map((signal) => ({
    userId,
    source,
    timestamp: at,
    signalType: signal.emotion,
    dimension: FAMILY_TO_DOMAIN[signal.family] ?? "emotion",
    confidence: signal.confidence,
    evidenceType: "self_report" as const,
    validity: 1,
    evidence: signal.evidence ? [signal.evidence] : [],
  }));
}

type Moved = Array<{ concept: string; from: number | null; to: number }>;

export interface FoldOptions {
  /** Envelope modality (default journal "text"; voice passes "voice"). */
  modality?: RawInput["modality"];
  /** Envelope source (default "journal"). */
  source?: RawInput["source"];
}

/**
 * Fold already-extracted universal signals into a Twin. Pure core, shared by
 * the journal path and the voice path — one fold, two provenances of text.
 */
export function foldHumanSignals(
  twin: Twin,
  humans: HumanSignal[],
  text: string,
  at: string,
  weight: number,
  envelope: FoldOptions = {},
): { twin: Twin; moved: Moved } {
  const signals = toIntelligenceSignals(humans);
  if (signals.length === 0) return { twin, moved: [] };

  const raw: RawInput = {
    modality: envelope.modality ?? "text",
    source: envelope.source ?? "journal",
    occurredAt: at,
    content: text,
    summary: text.trim().slice(0, 120),
    signals,
  };
  const { understood } = ingestInput(raw);
  if (!understood) return { twin, moved: [] };

  const { twin: next, moved } = updateTwin(twin, understood, weight, at);
  return { twin: next, moved: moved.map((m) => ({ concept: m.concept, from: m.from, to: m.to })) };
}

/**
 * Fold one journal text into a Twin. Pure: returns the next Twin and what it
 * moved, so the same text folded twice is comparable in a test.
 */
export function ingestJournalText(
  twin: Twin,
  text: string,
  at = new Date().toISOString(),
  weight = 0.25,
): { twin: Twin; moved: Moved } {
  return foldHumanSignals(twin, journalSignals(text, twin.id, at), text, at, weight);
}

/**
 * LLM refinement pass (intelligence-interpret edge function): same signal
 * shape as the lexicon, read for tone and negation. Best-effort — any failure
 * returns null and the caller falls back to the deterministic lexicon, so a
 * journal save never waits on or breaks because of the model.
 */
async function interpretSignals(text: string, userId: string, at: string): Promise<HumanSignal[] | null> {
  try {
    const { data, error } = await supabase.functions.invoke("intelligence-interpret", {
      body: { text, sourceType: "journal" },
    });
    if (error || !Array.isArray(data?.signals) || data.signals.length === 0) return null;
    const signals = (data.signals as Array<Record<string, unknown>>)
      .map((s): HumanSignal | null => {
        const emotion = typeof s.emotion === "string" ? s.emotion.trim() : "";
        const family = typeof s.family === "string" ? s.family.trim().toLowerCase() : "";
        const dimension = FAMILY_TO_DOMAIN[family];
        if (!emotion || !dimension) return null;
        return {
          userId,
          source: "journal",
          timestamp: at,
          signalType: emotion.slice(0, 40),
          dimension,
          // A model's reading of tone is inference, not the reader speaking —
          // the adapter maps this to "inferred" provenance and a lower fold
          // weight than the reader's own words.
          confidence: Math.max(0, Math.min(0.85, Number(s.confidence) || 0.5)),
          evidenceType: "ai_inference" as const,
          validity: 0.8,
          evidence: typeof s.evidence === "string" && s.evidence.trim() ? [s.evidence.trim().slice(0, 200)] : [],
        };
      })
      .filter((s): s is HumanSignal => s !== null);
    return signals.length > 0 ? signals : null;
  } catch {
    return null;
  }
}

/**
 * Persist a journal fold. Best-effort: a journal save must never fail because
 * the snapshot write did, and a text with no signals writes nothing.
 */
export async function ingestJournalEntry(
  client: unknown,
  userId: string,
  text: string,
  at = new Date().toISOString(),
): Promise<void> {
  if (!userId || !text || text.trim().length < 2) return;
  try {
    // Serialised fold: the read + LLM interpret + fold + save happen inside
    // the per-user queue, so a concurrent energy/game fold cannot be lost.
    await mutateTwin(client, userId, async (twin) => {
      // Interpret-first (tone-aware), lexicon fallback (deterministic). Either
      // way the entry folds exactly once.
      const llmSignals = await interpretSignals(text, userId, at);
      const { twin: next, moved } = llmSignals
        ? foldHumanSignals(twin, llmSignals, text, at, 0.25)
        : ingestJournalText(twin, text, at);
      // Same signals → the universal Observation store (best-effort).
      await writeHumanSignals(client, llmSignals ?? journalSignals(text, userId, at));
      return { next, changed: moved.length > 0 };
    });
  } catch {
    /* best-effort: the entry is saved; the model learns at the next entry */
  }
}
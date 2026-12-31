/**
 * voiceIngest.ts — a spoken reflection becomes Twin evidence (HISE Phase 5).
 *
 * Voice games already record reflections through the mic (useTranscribe →
 * stt-listen). Until now the transcript shaped the game and then vanished:
 * the reader's spoken words — the most unguarded self-report there is —
 * taught the Twin nothing.
 *
 * A transcript is the reader's own language, so it folds exactly like a
 * journal entry (same lexicon, same weight), with two honest differences:
 * the envelope says "voice", and validity is discounted to 0.85 because
 * transcription mishears. Best-effort by contract: a reflection save must
 * never fail because the snapshot write did.
 */

import { foldHumanSignals, journalSignals } from "./journalIngest";
import { mutateTwin } from "./twinStore";
import { writeHumanSignals } from "./observationStore";

/**
 * Persist a voice-transcript fold. Empty/short transcripts write nothing —
 * a two-word utterance is not evidence of anything.
 */
export async function ingestVoiceTranscript(
  client: unknown,
  userId: string,
  transcript: string,
  at = new Date().toISOString(),
): Promise<void> {
  if (!userId || !transcript || transcript.trim().length < 2) return;
  try {
    await mutateTwin(client, userId, (twin) => {
      const humans = journalSignals(transcript, userId, at, "voice").map((s) => ({
        ...s,
        validity: 0.85,
      }));
      const { twin: next, moved } = foldHumanSignals(twin, humans, transcript, at, 0.25, {
        modality: "voice",
        source: "self_report",
      });
      return { next, changed: moved.length > 0 };
    });
    // Voice transcript → universal Observation store (best-effort).
    await writeHumanSignals(
      client,
      journalSignals(transcript, userId, at, "voice").map((s) => ({ ...s, validity: 0.85 })),
    );
  } catch {
    /* best-effort: the reflection is kept; the model learns at the next one */
  }
}

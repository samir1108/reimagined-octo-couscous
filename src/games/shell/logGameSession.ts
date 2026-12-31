import { supabase } from "@/lib/supabase";
import { ingestInput } from "@/lib/intelligence/ingest";
import { toIntelligenceSignals, type HumanSignal } from "@/lib/intelligence/humanSignal";
import { mutateTwin } from "@/lib/intelligence/twinStore";
import { writeHumanSignals } from "@/lib/intelligence/observationStore";
import { updateTwin } from "@/lib/intelligence/twin";
import { track } from "@/lib/observability";

export interface GameSessionPayload {
  gameId: string;
  durationMs: number;
  outcome: "completed" | "abandoned" | "interrupted";
  signals: Record<string, unknown>;
}

/**
 * The universal-envelope form of a finished game (HISE Phase 5): a completed
 * game is behaviour evidence, like a completed sitting — observed engagement,
 * estimated by the system, never self-reported. Confidence follows the
 * outcome: finishing means little doubt the practice happened; abandoning
 * means the sitting happened but engagement did not.
 */
export function gameHumanSignal(
  payload: GameSessionPayload,
  userId: string,
  at = new Date().toISOString(),
): HumanSignal {
  const confidence =
    payload.outcome === "completed" ? 0.7 : payload.outcome === "interrupted" ? 0.3 : 0.15;
  return {
    userId,
    source: "game",
    timestamp: at,
    signalType: `${payload.gameId}:${payload.outcome}`,
    dimension: "practice",
    confidence,
    evidenceType: "behaviour",
    validity: 1,
    evidence: [`${payload.gameId} ${payload.outcome} (${Math.round(payload.durationMs / 1000)}s)`],
  };
}

/**
 * Log a finished game session to consciousness_signals.
 * Always silent on failure — games must never block the meditative exit on a network error.
 */
export async function logGameSession(payload: GameSessionPayload): Promise<void> {
  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (!user) return;

    await supabase.from("consciousness_signals").insert({
      user_id: user.id,
      source_type: "game",
      game_id: payload.gameId,
      game_signals: payload.signals as any,
      witness_signals: { game: payload.gameId, outcome: payload.outcome, duration_ms: payload.durationMs } as any,
      confidence: 0.6,
    });

    // Twin fold: the same sitting, seen as practice evidence by the Living
    // Human Model. Nested and silent — the game ledger above already landed,
    // and a snapshot write must never block the exit.
    try {
      const at = new Date().toISOString();
      const { understood } = ingestInput({
        modality: "event",
        source: "behaviour",
        occurredAt: at,
        summary: `game ${payload.gameId} ${payload.outcome}`,
        signals: toIntelligenceSignals([gameHumanSignal(payload, user.id, at)]),
      });
      if (understood) {
        await mutateTwin(supabase, user.id, (twin) => {
          const { twin: next, moved } = updateTwin(twin, understood, 0.2, at);
          return { next, changed: moved.length > 0 };
        });
        await writeHumanSignals(supabase, [gameHumanSignal(payload, user.id, at)]);
      }
    } catch {
      /* silent — best-effort enrichment only */
    }

    // Karma: award for finishing a game (throttled server-side to 3 min).
    // Only count real completions — abandoned/interrupted don't earn karma.
    if (payload.outcome === "completed") {
      track("practice_completed", { game: payload.gameId });
      try {
        await (supabase.rpc as any)("award_karma_event", {
          p_source: "game_complete",
          p_base: 8,
          p_weight: 1.0,
          p_metadata: { game_id: payload.gameId, duration_ms: payload.durationMs },
        });
      } catch (e) {
        // silent
      }
    }
  } catch (err) {
    console.warn("[logGameSession] silent fail:", err);
  }
}

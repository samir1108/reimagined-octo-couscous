/**
 * Remote persistence for the Program Universe.
 *
 * A finished program session is folded into the same consciousness records as
 * any other sitting: the outcome ledger, the V-level history and the personal
 * twin. Every call is best-effort — a failed write must never block a sitting
 * that already happened.
 */

import { supabase } from "@/lib/supabase";
import { recordOutcome } from "@/lib/intelligence/outcomeStore";
import { persistSessionVLevel } from "@/lib/unifiedSessionCompletion";
import { recordSessionToHumanModel } from "@/lib/humanModel/ledger";

export interface UniverseCompletionInput {
  programId: string;
  sessionIndex: number;
  pathLabel: string;
  karmaLevelName: string;
}

export interface UniverseCompletionResult {
  ok: boolean;
  reason?: string;
}

export async function completeUniverseSession(
  input: UniverseCompletionInput,
): Promise<UniverseCompletionResult> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, reason: "not authenticated" };

    const practiceId = `universe:${input.programId}:${input.sessionIndex}`;
    await Promise.allSettled([
      recordOutcome(supabase, user.id, {
        practiceId,
        completed: true,
        sessionId: null,
      }),
      persistSessionVLevel(user.id, null as unknown as string),
      recordSessionToHumanModel({
        userId: user.id,
        concept: `${input.pathLabel} · ${input.karmaLevelName}`,
        completed: true,
        arcId: `universe:${input.programId}`,
        sitIndex: input.sessionIndex,
      }),
    ]);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "persistence failed" };
  }
}

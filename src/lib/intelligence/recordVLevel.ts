/**
 * recordVLevel — write the V-Level row the app has never written.
 *
 * `v_level_history` has existed for months with the right shape and a
 * service-role insert policy; nothing has ever inserted into it. This is the
 * writer, kept thin so both the client and the edge function can call it.
 *
 * It is deliberately guarded: a session that produced no computation writes
 * nothing, because a duplicate row per sitting would make the series lie about
 * how often the reader actually practised.
 */

import { buildVLevelRecord, type VLevelComputation } from "./vlevelRecord";

/**
 * The narrow slice of a Supabase client this module needs. Declared rather than
 * imported so the edge function, the browser bundle and tests can each satisfy
 * it with their own client, and so a real `SupabaseClient` is assignable.
 */
export interface VLevelClient {
  from: (table: string) => {
    insert: (rows: Record<string, unknown>[]) => PromiseLike<{ error: { message: string } | null }>;
    // Written out linearly rather than as a self-referential chain: a query
    // builder that returns itself makes TypeScript instantiate Supabase's
    // deeply generic builder against itself, which trips TS2589.
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        order: (column: string, options: Record<string, unknown>) => {
          limit: (count: number) => PromiseLike<{
            data: Array<{ value: number; band: number }> | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };
}

export interface RecordVLevelArgs {
  // `unknown` because callers pass the browser client, edge clients and mocks;
  // Supabase's generic builder cannot be structurally matched without TS2589.
  supabase: unknown;
  userId: string;
  computed: VLevelComputation | null;
  /** The sitting this follows. Recorded so a duplicate write is detectable. */
  sessionId?: string | null;
}

export interface RecordVLevelResult {
  written: boolean;
  reason?: string;
}

/** Read the reader's series, oldest → newest. */
export async function readVLevelHistory(
  client: unknown,
  userId: string,
  limit = 90,
): Promise<Array<{ value: number; band: number }>> {
  const supabase = client as VLevelClient;
  const { data, error } = await supabase
    .from("v_level_history")
    .select("value,band")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  // The query is newest-first; the series is oldest-first.
  return [...data].reverse();
}

/**
 * Insert one row. Never throws: a failed history write must not fail a
 * sitting, because the sitting already happened.
 */
export async function recordVLevel(args: RecordVLevelArgs): Promise<RecordVLevelResult> {
  const { supabase, userId, computed, sessionId } = args;
  const store = supabase as VLevelClient;

  if (!computed) {
    return { written: false, reason: "no computation to record" };
  }
  if (!userId) {
    return { written: false, reason: "no user" };
  }

  const row = {
    // The record uses camelCase; the column is snake_case.
    user_id: userId,
    value: buildVLevelRecord(computed, userId).value,
    band: buildVLevelRecord(computed, userId).band,
    micro_level: buildVLevelRecord(computed, userId).microLevel,
    dimension_scores: buildVLevelRecord(computed, userId).dimensionScores,
    witness_quality: buildVLevelRecord(computed, userId).witnessQuality,
    loop_penalty: buildVLevelRecord(computed, userId).loopPenalty,
    integration_score: buildVLevelRecord(computed, userId).integrationScore,
    session_id: sessionId ?? null,
  };

  const { error } = await store.from("v_level_history").insert([row]);
  if (error) {
    // A history write is the lowest-stakes write in the loop; log and continue.
    console.warn("[vlevel] history write failed:", error.message);
    return { written: false, reason: error.message };
  }
  return { written: true };
}
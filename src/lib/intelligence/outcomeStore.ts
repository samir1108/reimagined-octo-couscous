/**
 * outcomeStore.ts — persist the outcome ledger (E6).
 *
 * `outcomeLedger.ts` is the pure model; this is its home. One row per sitting
 * in `outcome_ledger` (RLS: own rows only). Every function is best-effort and
 * never throws: an outcome write that fails must never fail a sitting that
 * already happened.
 */

import type { SessionPlan } from "@/lib/session-shell/types";
import { getDomainByCode } from "@/lib/session/universe/taxonomy";
import type { HelpedAnswer, OutcomeRecord } from "./outcomeLedger";

/** Narrow slice of the Supabase client this store needs. */
export interface OutcomeStoreClient {
  from(table: string): {
    insert(rows: Record<string, unknown>[]): PromiseLike<{ error: { message: string } | null }>;
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options: { ascending: boolean }): {
          limit(count: number): PromiseLike<{
            data: OutcomeRow[] | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
    update(values: Record<string, unknown>): {
      eq(column: string, value: string): {
        eq(column: string, value: string): PromiseLike<{ error: { message: string } | null }>;
      };
    };
  };
}

export interface OutcomeRow {
  practice_id: string;
  loop_id: string | null;
  at: string;
  completed: boolean;
  helped: HelpedAnswer | null;
}

export interface RecordOutcomeInput {
  practiceId: string;
  loopId?: string | null;
  /** The sitting id this outcome belongs to — lets feedback update it later. */
  sessionId?: string | null;
  completed: boolean;
  helped?: HelpedAnswer | null;
  at?: string;
}

function rowToOutcome(row: OutcomeRow): OutcomeRecord {
  return {
    practiceId: row.practice_id,
    loopId: row.loop_id ?? null,
    at: row.at,
    completed: Boolean(row.completed),
    helped: row.helped ?? null,
  };
}

/** Record one sitting outcome. Returns the record, or null on failure. */
export async function recordOutcome(
  client: unknown,
  userId: string,
  input: RecordOutcomeInput,
): Promise<{ record: OutcomeRecord | null; reason?: string }> {
  if (!userId) return { record: null, reason: "no user" };
  const practiceId = input.practiceId.trim().slice(0, 160) || "session";
  const at = input.at ?? new Date().toISOString();
  const store = client as OutcomeStoreClient;
  try {
    const { error } = await store.from("outcome_ledger").insert([
      {
        user_id: userId,
        session_id: input.sessionId ?? null,
        practice_id: practiceId,
        loop_id: input.loopId ?? null,
        at,
        completed: input.completed,
        helped: input.helped ?? null,
      },
    ]);
    if (error) return { record: null, reason: error.message };
    return {
      record: {
        practiceId,
        loopId: input.loopId ?? null,
        at,
        completed: input.completed,
        helped: input.helped ?? null,
      },
    };
  } catch (e) {
    return { record: null, reason: (e as Error).message };
  }
}

/** Attach the reader's post-sitting answer to the outcome row(s) for a sitting. */
export async function recordOutcomeFeedback(
  client: unknown,
  userId: string,
  sessionId: string,
  helped: HelpedAnswer,
): Promise<{ saved: boolean; reason?: string }> {
  if (!userId || !sessionId) return { saved: false, reason: "missing key" };
  const store = client as OutcomeStoreClient;
  try {
    const { error } = await store
      .from("outcome_ledger")
      .update({ helped })
      .eq("user_id", userId)
      .eq("session_id", sessionId);
    if (error) return { saved: false, reason: error.message };
    return { saved: true };
  } catch (e) {
    return { saved: false, reason: (e as Error).message };
  }
}

/** Read the reader's recent outcomes, newest first. Empty on any failure. */
export async function loadOutcomes(client: unknown, userId: string, limit = 200): Promise<OutcomeRecord[]> {
  if (!userId) return [];
  const store = client as OutcomeStoreClient;
  try {
    const { data, error } = await store
      .from("outcome_ledger")
      .select("practice_id, loop_id, at, completed, helped")
      .eq("user_id", userId)
      .order("at", { ascending: false })
      .limit(Math.max(1, Math.min(500, Math.round(limit))));
    if (error || !Array.isArray(data)) return [];
    return data.map(rowToOutcome);
  } catch {
    return [];
  }
}

/**
 * Which practice an outcome is attributed to.
 *
 * Preference: the prescription's concept (what the sitting was FOR) → the
 * primary practice the server/client reported → the keystone (or first)
 * widget's id → the library session it was personalized from → "session".
 * The loop id comes from the genome theme when it was a loop theme.
 */
export function sittingOutcomeTarget(
  plan?: SessionPlan | null,
  fallbackPractice?: string | null,
): { practiceId: string; loopId: string | null } {
  const meta = plan?._meta;
  const theme = typeof meta?.genomeTheme === "string" ? meta.genomeTheme : "";
  const loopId = theme.startsWith("loop:") && theme.length > 5 ? theme.slice(5) : null;

  // A Conscious Session Universe sitting is attributed to its universe domain
  // (`universe:<domain>`) so H-Level breadth can be rebuilt from the ledger.
  const consciousId = typeof meta?.consciousSessionId === "string" ? meta.consciousSessionId : "";
  if (consciousId) {
    const code = consciousId.split("-")[1] ?? "";
    const domain = getDomainByCode(code)?.id;
    if (domain) return { practiceId: `universe:${domain}`, loopId };
  }

  const concept =
    typeof meta?.prescription?.concept === "string" && meta.prescription.concept.trim()
      ? meta.prescription.concept.trim()
      : null;
  const fallback =
    typeof fallbackPractice === "string" && fallbackPractice.trim() ? fallbackPractice.trim() : null;
  const steps = plan?.steps ?? [];
  const keystone = steps.find((s) => s.keystone) ?? steps[0];
  const keystoneWidget =
    typeof keystone?.params?.widgetId === "string" && keystone.params.widgetId ? keystone.params.widgetId : null;
  const anyWidget =
    keystoneWidget ??
    steps
      .map((s) => (typeof s.params?.widgetId === "string" ? s.params.widgetId : null))
      .find((id): id is string => Boolean(id)) ??
    null;
  const library = meta?.librarySessionId ? String(meta.librarySessionId) : null;
  const practiceId = concept ?? fallback ?? anyWidget ?? library ?? "session";
  return { practiceId, loopId };
}

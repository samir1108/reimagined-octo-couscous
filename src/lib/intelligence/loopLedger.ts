/**
 * loopLedger.ts — persistence + confirmation flow for behavioural loops and
 * the karma action ledger (F16). Best-effort: a failed write never fails the
 * sitting, and a loop is only "confirmed" when the reader says so.
 */
import type { PatternChain } from "./patternGraph";

export type LoopStatus = "observed" | "confirmed" | "dismissed" | "resolved";

export interface LoopStateInput {
  loopId: string;
  label?: string | null;
  chain?: PatternChain | Record<string, unknown> | null;
  severity?: number | null;
  awareness?: number | null;
  status?: LoopStatus;
  evidenceIds?: string[];
  lastSeenAt?: string;
}

export interface KarmaActionInput {
  intention?: string | null;
  action: string;
  consequence?: string | null;
  awareness?: number | null;
  correction?: string | null;
  userVerified?: boolean;
  observedAt?: string;
}

interface WriteClient {
  from(table: string): {
    upsert(rows: Record<string, unknown>[], opts: { onConflict: string }): PromiseLike<{ error: { message?: string } | null }>;
    insert(row: Record<string, unknown>): PromiseLike<{ error: { message?: string } | null }>;
    update(patch: Record<string, unknown>): {
      eq(column: string, value: string): {
        eq(column: string, value: string): PromiseLike<{ error: { message?: string } | null }>;
      };
    };
  };
}

export function toLoopRow(userId: string, input: LoopStateInput): Record<string, unknown> {
  return {
    user_id: userId,
    loop_id: input.loopId,
    label: input.label ?? null,
    chain: input.chain ?? {},
    severity: input.severity ?? null,
    awareness: input.awareness ?? null,
    status: input.status ?? "observed",
    evidence_ids: input.evidenceIds ?? [],
    last_seen_at: input.lastSeenAt ?? new Date().toISOString(),
  };
}

export function toKarmaRow(userId: string, input: KarmaActionInput): Record<string, unknown> {
  return {
    user_id: userId,
    intention: input.intention ?? null,
    action: input.action,
    consequence: input.consequence ?? null,
    awareness: input.awareness ?? null,
    correction: input.correction ?? null,
    user_verified: Boolean(input.userVerified),
    observed_at: input.observedAt ?? new Date().toISOString(),
  };
}

/** Upsert an observed/confirmed loop. Returns true when persisted. */
export async function saveLoopState(
  client: unknown,
  userId: string,
  input: LoopStateInput,
): Promise<boolean> {
  if (!userId || !input.loopId) return false;
  try {
    const db = client as WriteClient;
    const res = await db
      .from("behavioural_loops")
      .upsert([toLoopRow(userId, input)], { onConflict: "user_id,loop_id" });
    return !res?.error;
  } catch {
    return false;
  }
}

/** Reader confirmation flow: confirm / dismiss / resolve a loop. */
export async function confirmLoop(
  client: unknown,
  userId: string,
  loopId: string,
  status: LoopStatus,
): Promise<boolean> {
  if (!userId || !loopId) return false;
  try {
    const db = client as WriteClient;
    const res = await db
      .from("behavioural_loops")
      .update({ status, last_seen_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("loop_id", loopId);
    return !res?.error;
  } catch {
    return false;
  }
}

/** Append one intention → action → consequence row. No points, no scoring. */
export async function recordKarmaAction(
  client: unknown,
  userId: string,
  input: KarmaActionInput,
): Promise<boolean> {
  if (!userId || !input.action) return false;
  try {
    const db = client as WriteClient;
    const res = await db.from("karma_actions").insert(toKarmaRow(userId, input));
    return !res?.error;
  } catch {
    return false;
  }
}

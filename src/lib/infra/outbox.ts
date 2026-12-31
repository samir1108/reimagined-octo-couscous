/**
 * outbox.ts — durable fan-out for post-completion work (F7).
 *
 * A completion must not depend on a network round-trip to a secondary function.
 * Instead of fire-and-forget `void invoke(...)`, the event is written to the
 * `outbox` table (crash-safe), and the `outbox-worker` edge function drains it
 * with retries and backoff. Best-effort: a failed enqueue never fails the sit.
 */

export type OutboxTopic =
  | "session.consciousness"
  | "outcome.correlate"
  | "memory.synthesize"
  | "mirror.snapshot";

export interface OutboxEventInput {
  userId: string;
  topic: OutboxTopic;
  payload: Record<string, unknown>;
  idempotencyKey?: string | null;
  availableAt?: string | null;
}

export function toOutboxRow(event: OutboxEventInput): Record<string, unknown> {
  return {
    user_id: event.userId,
    topic: event.topic,
    payload: event.payload,
    idempotency_key: event.idempotencyKey ?? null,
    available_at: event.availableAt ?? new Date().toISOString(),
  };
}

interface OutboxInsertClient {
  from(table: string): {
    insert(row: Record<string, unknown>): PromiseLike<{ error: { code?: string; message?: string } | null }>;
  };
}

/**
 * Enqueue one event. Returns true when it was accepted by the store.
 * On a missing table / RLS failure it returns false so the caller can fall back
 * to the old direct call.
 */
export async function enqueueOutbox(client: unknown, event: OutboxEventInput): Promise<boolean> {
  if (!event.userId || !event.topic) return false;
  try {
    const db = client as OutboxInsertClient;
    const res = await db.from("outbox").insert(toOutboxRow(event));
    if (res?.error) return false;
    return true;
  } catch {
    return false;
  }
}

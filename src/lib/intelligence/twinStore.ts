/**
 * twinStore.ts — persist the Personal Twin.
 *
 * The Twin has been a data structure with no home: built, tested, folded
 * forward — and lost the moment the tab closed. This writes it to
 * `user_state_snapshot.payload` (a jsonb column that already exists) and reads
 * it back, so the model survives across sessions instead of starting from empty
 * every time.
 *
 * Two properties matter:
 *
 *   1. Deserialising an old or damaged payload returns an empty Twin rather than
 *      throwing — a sitting must never fail because history is unreadable.
 *   2. The stored payload is versioned. A Twin written by an older model can be
 *      recognised and discarded instead of being misread by a newer one.
 */

import { TWIN_VERSION, emptyTwin, type Twin } from "./twin";

/** The narrow slice of a Supabase client this module needs. */
export interface TwinStoreClient {
  from(table: string): {
    insert(rows: Record<string, unknown>[]): PromiseLike<{ error: { message: string } | null }>;
    delete(): {
      eq(column: string, value: string): PromiseLike<{ error: { message: string } | null }>;
    };
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options: Record<string, unknown>): {
          limit(count: number): PromiseLike<{
            data: Array<{ payload: unknown }> | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };
}

/** The JSON shape written to the payload column. */
export interface TwinPayload {
  version: string;
  twin: Twin;
}

/** Serialise a Twin for storage. */
export function serializeTwin(twin: Twin): TwinPayload {
  return { version: TWIN_VERSION, twin };
}

/**
 * Deserialise a stored payload.
 *
 * Anything that is not a well-formed Twin of the current version yields an empty
 * Twin. Losing one snapshot is recoverable; throwing on it is not.
 */
export function deserializeTwin(payload: unknown, userId: string): Twin {
  if (!payload || typeof payload !== "object") return emptyTwin(userId);
  const maybe = payload as Partial<TwinPayload>;
  if (maybe.version !== TWIN_VERSION) return emptyTwin(userId);
  const twin = maybe.twin;
  if (!twin || typeof twin !== "object" || !twin.beliefs || !Array.isArray(twin.evidence)) {
    return emptyTwin(userId);
  }
  return { ...twin, id: twin.id || userId };
}

/**
 * Read the reader's Twin, or an empty one when none is stored.
 *
 * `client` is `unknown` on purpose: the same function is called with the
 * browser `SupabaseClient`, edge-runtime clients and test doubles, and TypeScript
 * cannot structurally match Supabase's deeply generic query builder without
 * tripping TS2589. The shape is asserted here, once, instead of at every caller.
 */
export async function loadTwin(client: unknown, userId: string): Promise<Twin> {
  const store = client as TwinStoreClient;
  try {
    const { data, error } = await store
      .from("user_state_snapshot")
      .select("payload")
      .eq("user_id", userId)
      .order("computed_at", { ascending: false })
      .limit(1);
    if (error || !data || data.length === 0) return emptyTwin(userId);
    return deserializeTwin(data[0].payload, userId);
  } catch {
    return emptyTwin(userId);
  }
}

/**
 * Persist the reader's Twin. Never throws: a failed snapshot write must not fail
 * a sitting that already happened. The previous snapshot is removed first so
 * `user_state_snapshot` holds one current Twin per reader rather than a pile.
 */
export async function saveTwin(
  client: unknown,
  userId: string,
  twin: Twin,
  at = new Date().toISOString(),
): Promise<{ saved: boolean; reason?: string }> {
  if (!userId) return { saved: false, reason: "no user" };
  const store = client as TwinStoreClient;
  try {
    const cleared = await store.from("user_state_snapshot").delete().eq("user_id", userId);
    if (cleared.error) return { saved: false, reason: cleared.error.message };
    const inserted = await store.from("user_state_snapshot").insert([
      { user_id: userId, payload: serializeTwin(twin), computed_at: at },
    ]);
    if (inserted.error) return { saved: false, reason: inserted.error.message };
    return { saved: true };
  } catch (e) {
    return { saved: false, reason: (e as Error).message };
  }
}

/**
 * Serialised read-modify-write for the Twin.
 *
 * Every writer used to `loadTwin → updateTwin → saveTwin` independently. Two
 * writers (e.g. energy tap + journal) interleaved: both loaded the same base,
 * both saved — the second overwrite silently dropped the first fold. The queue
 * below serialises folds per user within the tab, so each fold sees the
 * previous one's result. `changed: false` skips the write entirely.
 */
const writeQueues = new Map<string, Promise<void>>();

export type TwinFoldResult<T = unknown> = { next: Twin; changed: boolean; result?: T };

export function mutateTwin<T = unknown>(
  client: unknown,
  userId: string,
  fold: (twin: Twin) => Promise<TwinFoldResult<T>> | TwinFoldResult<T>,
): Promise<T | undefined> {
  if (!userId) return Promise.resolve(undefined);
  const previous = writeQueues.get(userId) ?? Promise.resolve();
  const run = previous
    .then(async () => {
      const twin = await loadTwin(client, userId);
      const out = await fold(twin);
      if (out.changed) await saveTwin(client, userId, out.next);
      return out.result;
    })
    .catch(() => undefined as T | undefined);
  const tail = run.then(() => undefined);
  writeQueues.set(userId, tail);
  void tail.then(() => {
    if (writeQueues.get(userId) === tail) writeQueues.delete(userId);
  });
  return run;
}
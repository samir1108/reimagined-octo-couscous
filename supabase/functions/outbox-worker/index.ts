// ============================================================
// OUTBOX WORKER — drains public.outbox with retries + backoff (F7)
// ============================================================
// Called by the scheduler (or manually with the service-role key).
// Topics:
//   session.consciousness  -> ai-composer (action: consciousness-engine)
//   outcome.correlate      -> correlate-session-outcome
//   memory.synthesize      -> memory-engine (action: synthesize-daily)
//
// Every event is claimed before work and released on failure with an
// exponential backoff; after MAX_ATTEMPTS it is marked failed.

import { createClient } from "npm:@supabase/supabase-js@2";
import { withMiddleware, successResponse } from "../_shared/middleware.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

const MAX_ATTEMPTS = 5;
const BATCH = 25;

interface OutboxRow {
  id: string;
  user_id: string | null;
  topic: string;
  payload: Record<string, unknown> | null;
  attempts: number;
}

function backoffMinutes(attempts: number): number {
  return Math.min(360, Math.pow(2, attempts) * 5);
}

async function callFunction(name: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${SERVICE_ROLE}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function dispatch(row: OutboxRow): Promise<boolean> {
  const payload = row.payload ?? {};
  switch (row.topic) {
    case "session.consciousness":
      return callFunction("ai-composer", { action: "consciousness-engine", ...payload });
    case "outcome.correlate":
      return callFunction("correlate-session-outcome", payload);
    case "memory.synthesize":
      return callFunction("memory-engine", { action: "synthesize-daily", date: payload.date });
    default:
      return false;
  }
}

async function markDone(id: string): Promise<void> {
  await admin
    .from("outbox")
    .update({ status: "done", processed_at: new Date().toISOString() })
    .eq("id", id);
}

async function releaseFailed(row: OutboxRow, error: string): Promise<void> {
  const attempts = row.attempts + 1;
  if (attempts >= MAX_ATTEMPTS) {
    await admin
      .from("outbox")
      .update({ status: "failed", attempts, last_error: error, processed_at: new Date().toISOString() })
      .eq("id", row.id);
    return;
  }
  const nextAt = new Date(Date.now() + backoffMinutes(attempts) * 60_000).toISOString();
  await admin
    .from("outbox")
    .update({ status: "pending", attempts, last_error: error, available_at: nextAt })
    .eq("id", row.id);
}

Deno.serve(
  withMiddleware(
    async (req) => {
      const auth = req.headers.get("Authorization") ?? "";
      if (!auth.includes(SERVICE_ROLE)) {
        return new Response(JSON.stringify({ ok: false, error: "forbidden" }), { status: 403 });
      }

      const { data, error } = await admin
        .from("outbox")
        .select("id,user_id,topic,payload,attempts")
        .eq("status", "pending")
        .lte("available_at", new Date().toISOString())
        .order("available_at", { ascending: true })
        .limit(BATCH);

      if (error) return successResponse({ ok: false, error: error.message });
      const rows = (data ?? []) as OutboxRow[];

      let processed = 0;
      let failed = 0;
      let memoryDone = false;

      for (const row of rows) {
        // memory.synthesize is global (one run covers every active reader):
        // process it once, then mark the rest of the batch done.
        if (row.topic === "memory.synthesize" && memoryDone) {
          await markDone(row.id);
          processed += 1;
          continue;
        }
        await admin.from("outbox").update({ status: "processing" }).eq("id", row.id);
        const ok = await dispatch(row);
        if (ok) {
          if (row.topic === "memory.synthesize") memoryDone = true;
          await markDone(row.id);
          processed += 1;
        } else {
          await releaseFailed(row, `dispatch failed for ${row.topic}`);
          failed += 1;
        }
      }

      return successResponse({ ok: true, claimed: rows.length, processed, failed });
    },
    { requireAuth: false },
  ),
);

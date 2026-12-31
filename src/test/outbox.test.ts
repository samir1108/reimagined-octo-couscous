import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { enqueueOutbox, toOutboxRow } from "@/lib/infra/outbox";

const outboxSql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231140000_outbox.sql"), "utf8");
const schedulerSql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231141000_outbox_scheduler.sql"), "utf8");

describe("outbox (F7)", () => {
  it("maps an event to a snake_case row with an idempotency key", () => {
    const row = toOutboxRow({
      userId: "u1",
      topic: "session.consciousness",
      payload: { sessionId: "s1" },
      idempotencyKey: "consciousness:s1",
    });
    expect(row).toMatchObject({
      user_id: "u1",
      topic: "session.consciousness",
      payload: { sessionId: "s1" },
      idempotency_key: "consciousness:s1",
    });
    expect(typeof row.available_at).toBe("string");
  });

  it("enqueues best-effort and returns false when the store rejects", async () => {
    const inserted: Record<string, unknown>[] = [];
    const ok = {
      from() {
        return {
          insert: async (row: Record<string, unknown>) => {
            inserted.push(row);
            return { error: null };
          },
        };
      },
    };
    expect(await enqueueOutbox(ok, { userId: "u1", topic: "session.consciousness", payload: {} })).toBe(true);
    expect(inserted).toHaveLength(1);

    const bad = { from: () => ({ insert: async () => ({ error: { message: "no table" } }) }) };
    expect(await enqueueOutbox(bad, { userId: "u1", topic: "session.consciousness", payload: {} })).toBe(false);
    expect(await enqueueOutbox({}, { userId: "u1", topic: "session.consciousness", payload: {} })).toBe(false);
    expect(await enqueueOutbox(ok, { userId: "", topic: "session.consciousness", payload: {} })).toBe(false);
  });

  it("ships the outbox table, idempotency index, daily synthesis fn and guarded scheduler", () => {
    expect(outboxSql).toContain("create table if not exists public.outbox");
    expect(outboxSql).toContain("outbox_idempotency_idx");
    expect(outboxSql).toContain("enqueue_daily_memory_synthesis");
    expect(schedulerSql).toContain("pg_cron");
    expect(schedulerSql).toContain("consciousos-daily-memory-synthesis");
  });
});

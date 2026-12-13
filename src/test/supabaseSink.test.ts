import { beforeEach, describe, expect, it, vi } from "vitest";

const insertMock = vi.fn(async (_rows: unknown) => ({ error: null }));
const getUserMock = vi.fn(async () => ({ data: { user: { id: "u1" } } }));

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: { getUser: () => getUserMock() },
    from: () => ({ insert: (rows: unknown) => insertMock(rows) }),
  },
}));

import {
  flushAnalyticsSink,
  supabaseAnalyticsSink,
} from "@/lib/analytics/supabaseSink";
import type { ObservedEvent } from "@/lib/observability";

/**
 * The sink is the privacy boundary between the app and the analytics table:
 * product events persist, console chatter does not, error stacks never do.
 * These tests pin that mapping so a future edit cannot quietly widen it.
 */

const evt = (overrides: Partial<ObservedEvent>): ObservedEvent => ({
  id: "evt_1",
  timestamp: "2026-12-13T09:00:00.000Z",
  sessionId: "s1",
  type: "event",
  name: "session_completed",
  level: "info",
  ...overrides,
});

beforeEach(() => {
  insertMock.mockClear();
  getUserMock.mockReset();
  getUserMock.mockResolvedValue({ data: { user: { id: "u1" } } });
});

describe("supabaseAnalyticsSink", () => {
  it("persists a product event with its categorical props", async () => {
    supabaseAnalyticsSink.capture(evt({ props: { steps: 4, durationSeconds: 600 } }));
    await flushAnalyticsSink();
    expect(insertMock).toHaveBeenCalledTimes(1);
    const rows = insertMock.mock.calls[0][0] as Array<Record<string, unknown>>;
    expect(rows).toHaveLength(1);
    expect(rows[0].user_id).toBe("u1");
    expect(rows[0].event).toBe("session_completed");
    const props = rows[0].properties as Record<string, unknown>;
    expect(props.steps).toBe(4);
    expect(props.level).toBe("info");
  });

  it("drops console warnings entirely — volume without signal", async () => {
    supabaseAnalyticsSink.capture(
      evt({ type: "message", name: "console.warn", level: "warn", message: "something chatty" }),
    );
    await flushAnalyticsSink();
    expect(insertMock).not.toHaveBeenCalled();
  });

  it("keeps real errors as error:<name> with a truncated message and no stack", async () => {
    supabaseAnalyticsSink.capture(
      evt({
        type: "error",
        name: "TypeError",
        level: "error",
        message: "x".repeat(500),
        stack: "at somewhere (file.ts:1:1)",
      }),
    );
    await flushAnalyticsSink();
    const rows = insertMock.mock.calls[0][0] as Array<Record<string, unknown>>;
    expect(rows[0].event).toBe("error:TypeError");
    const props = rows[0].properties as Record<string, unknown>;
    expect((props.message as string).length).toBe(200);
    expect(props.stack).toBeUndefined();
  });

  it("drops the batch when there is no signed-in user", async () => {
    getUserMock.mockResolvedValue({ data: { user: null } });
    supabaseAnalyticsSink.capture(evt({}));
    await flushAnalyticsSink();
    expect(insertMock).not.toHaveBeenCalled();
    // And it does not linger to be inserted under a later user.
    getUserMock.mockResolvedValue({ data: { user: { id: "u1" } } });
    await flushAnalyticsSink();
    expect(insertMock).not.toHaveBeenCalled();
  });
});

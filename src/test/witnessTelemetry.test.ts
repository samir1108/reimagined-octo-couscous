import { describe, expect, it, beforeEach } from "vitest";
import { createEvent, queueEvent, readQueue } from "@/games/witness/integrate/telemetry";

describe("THE WITNESS — telemetry events (W-16)", () => {
  beforeEach(() => localStorage.clear());

  it("builds typed events with defaults", () => {
    const e = createEvent("level_start", { levelId: "w1-l01", worldId: "arrival", payload: { tier: "intro" } });
    expect(e).toMatchObject({ name: "level_start", levelId: "w1-l01", worldId: "arrival" });
    expect(e.at).toBeTypeOf("number");
    expect(e.payload?.tier).toBe("intro");
  });

  it("queues events in order and caps the queue", () => {
    expect(readQueue()).toHaveLength(0);
    queueEvent(createEvent("game_start"));
    queueEvent(createEvent("world_enter", { worldId: "arrival" }));
    const q = readQueue();
    expect(q.map((e) => e.name)).toEqual(["game_start", "world_enter"]);

    for (let i = 0; i < 250; i += 1) queueEvent(createEvent("hint_used", { levelId: "w1-l01" }));
    expect(readQueue().length).toBeLessThanOrEqual(200);
    expect(readQueue().at(-1)?.name).toBe("hint_used");
  });

  it("covers every required event name", () => {
    const names = [
      "game_start",
      "world_enter",
      "level_start",
      "level_complete",
      "level_abandon",
      "level_retry",
      "hint_used",
      "level_replay",
      "difficulty_change",
      "reflection_complete",
    ] as const;
    for (const n of names) queueEvent(createEvent(n));
    expect(readQueue().map((e) => e.name)).toEqual([...names]);
  });
});

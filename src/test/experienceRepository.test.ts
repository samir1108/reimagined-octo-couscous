import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildSessionRow,
  buildStepRows,
  newExperienceId,
  type SaveExperienceInput,
} from "@/lib/session-shell/experience/data/experienceRepository";
import {
  enqueueExperienceSave,
  flushExperienceOutbox,
  readExperienceOutbox,
} from "@/lib/session-shell/experience/data/outbox";

const INPUT: SaveExperienceInput = {
  id: "11111111-1111-4111-8111-111111111111",
  userId: "user-1",
  session: {
    frameworkId: "mirror",
    title: "Look, Then Look Again",
    composerVersion: "rules-1",
    reasons: ["suits your morning"],
    steps: [
      { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle.", widgetId: "breath_orb" },
      { kind: "inquiry", beat: "peak", minutes: 2, title: "First look", line: "Why?", widgetId: "self_inquiry" },
    ] as SaveExperienceInput["session"]["steps"],
  },
  results: [
    { index: 0, outcome: "completed", activeSeconds: 118.6 },
    { index: 1, outcome: "skipped", activeSeconds: 0 },
  ],
  status: "completed",
  moodBefore: "stuck",
  moodAfter: "steady",
  minutesAvailable: 7,
  completedAt: "2027-01-01T10:00:00.000Z",
};

describe("experience repository", () => {
  beforeEach(() => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
  });

  it("builds the session row with exact fields", () => {
    const row = buildSessionRow(INPUT, INPUT.id!);
    expect(row).toMatchObject({
      id: INPUT.id,
      user_id: "user-1",
      framework_id: "mirror",
      title: "Look, Then Look Again",
      composer_version: "rules-1",
      status: "completed",
      mood_before: "stuck",
      mood_after: "steady",
      minutes_available: 7,
    });
    expect(row.reasons).toEqual(["suits your morning"]);
  });

  it("builds step rows from real results and dedupes indices", () => {
    const rows = buildStepRows({
      ...INPUT,
      results: [
        { index: 0, outcome: "completed", activeSeconds: 30 },
        { index: 1, outcome: "completed", activeSeconds: 10 },
        { index: 1, outcome: "skipped", activeSeconds: 0 },
        { index: 9, outcome: "completed", activeSeconds: 5 },
      ],
    });
    expect(rows).toEqual([
      {
        session_id: INPUT.id,
        step_index: 0,
        kind: "breath",
        widget_id: "breath_orb",
        outcome: "completed",
        active_seconds: 30,
      },
      {
        session_id: INPUT.id,
        step_index: 1,
        kind: "inquiry",
        widget_id: "self_inquiry",
        outcome: "skipped",
        active_seconds: 0,
      },
    ]);
  });

  it("rounds active seconds and never stores negative values", () => {
    const rows = buildStepRows({
      ...INPUT,
      results: [{ index: 0, outcome: "completed", activeSeconds: -5 }],
    });
    expect(rows[0].active_seconds).toBe(0);
  });

  it("generates uuid-shaped ids", () => {
    expect(newExperienceId()).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("queues failed writes and flushes them idempotently", async () => {
    enqueueExperienceSave(INPUT);
    enqueueExperienceSave(INPUT); // same id replaces
    expect(readExperienceOutbox()).toHaveLength(1);

    const failing = vi.fn(async () => ({ ok: false, id: INPUT.id! }));
    const first = await flushExperienceOutbox(failing);
    expect(first).toEqual({ saved: 0, remaining: 1 });
    expect(readExperienceOutbox()).toHaveLength(1);

    const succeeding = vi.fn(async () => ({ ok: true, id: INPUT.id! }));
    const second = await flushExperienceOutbox(succeeding);
    expect(second).toEqual({ saved: 1, remaining: 0 });
    expect(readExperienceOutbox()).toHaveLength(0);
    expect(succeeding).toHaveBeenCalledTimes(1);
  });

  it("returns zero counts when the outbox is empty", async () => {
    expect(await flushExperienceOutbox()).toEqual({ saved: 0, remaining: 0 });
  });
});

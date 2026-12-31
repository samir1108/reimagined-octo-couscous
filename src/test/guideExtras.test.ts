import { describe, it, expect, beforeEach } from "vitest";
import { buildMirror } from "@/lib/mirror";
import { buildDailyNudge, buildFollowUps, buildMirrorContext } from "@/lib/guide/guideExtras";
import {
  advanceJourney,
  getBookmarks,
  getJourneyProgress,
  getRecentInsights,
  removeBookmark,
  rememberInsight,
  saveBookmark,
} from "@/lib/guide/guideMemory";
import {
  getModeOutcomes,
  recordModeMoodAfter,
  recordModeMoodBefore,
  recordModeUse,
} from "@/lib/guide/modeAnalytics";

const NOW = new Date("2026-12-30T10:00:00.000Z");

describe("guide extras", () => {
  it("builds a quiet mirror context from a Mirror model", () => {
    const model = buildMirror({
      now: NOW,
      profile: { overall_band: 4, v_level_current: 4.2, h_capacities: { presence: 7, equanimity: 4 } },
      plan: { band: 4, vLevel: 4.2 },
      loops: [{ id: "l1", loop_id: "VAL001", severity: "moderate", awareness_score: 0.4 }],
    });
    const ctx = buildMirrorContext(model);
    expect(ctx).toContain("Band 4");
    expect(ctx).toContain("People-Pleasing");
    expect(ctx).toMatch(/never recite scores/i);
  });

  it("suggests up to three mode-aware follow-ups", () => {
    const fu = buildFollowUps("observation", "What do you notice right now?");
    expect(fu.length).toBeLessThanOrEqual(3);
    expect(fu.length).toBeGreaterThan(0);
    const unknown = buildFollowUps("unknown_mode", "Okay.");
    expect(unknown).toContain("Go one layer deeper");
  });

  it("builds a daily nudge from real signals", () => {
    const nudge = buildDailyNudge({ streak: 5 });
    expect(nudge.eyebrow).toBe("Today's nudge");
    expect(nudge.modeId).toBe("observation");
    const themeNudge = buildDailyNudge({ themeTitle: "Patience", streak: 1 });
    expect(themeNudge.text).toContain("Patience");
  });
});

describe("guide memory (device-local)", () => {
  beforeEach(() => localStorage.clear());

  it("saves and removes bookmarks", () => {
    const b = saveBookmark({ content: "A line to remember", modeId: "story" });
    expect(getBookmarks()).toHaveLength(1);
    removeBookmark(b.id);
    expect(getBookmarks()).toHaveLength(0);
  });

  it("remembers recent insights with a recall line", () => {
    rememberInsight("I keep noticing that I rush when I am afraid.", "observation");
    expect(getRecentInsights(3)[0].text).toMatch(/rush/);
  });

  it("advances journey progress once per day", () => {
    const first = advanceJourney("observation-7", 7);
    expect(first.day).toBe(1);
    const sameDay = advanceJourney("observation-7", 7);
    expect(sameDay.day).toBe(1);
    expect(getJourneyProgress()["observation-7"].day).toBe(1);
  });
});

describe("mode outcomes with mood before/after", () => {
  beforeEach(() => localStorage.clear());

  it("computes the average mood shift from paired readings", () => {
    recordModeUse("story");
    recordModeMoodBefore("story", 2);
    const delta = recordModeMoodAfter("story", 4);
    expect(delta).toBe(2);

    const outcome = getModeOutcomes().find((o) => o.modeId === "story");
    expect(outcome?.uses).toBe(1);
    expect(outcome?.avgMoodShift).toBe(2);
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import { suggestModes } from "@/lib/guide/modeRouter";
import { MODE_ICONS, FAMILY_ICONS } from "@/lib/guide/modeMeta";
import { GUIDE_MODES } from "@/lib/guideModes";
import {
  getModeStats,
  mostHelpfulModeIds,
  recentModeIds,
  recordModeDuration,
  recordModeFeedback,
  recordModeUse,
} from "@/lib/guide/modeAnalytics";

describe("mode icons", () => {
  it("every guide mode and family has an icon", () => {
    const missing = GUIDE_MODES.filter((m) => !MODE_ICONS[m.id]).map((m) => m.id);
    expect(missing).toEqual([]);
    expect(Object.keys(FAMILY_ICONS)).toHaveLength(6);
  });
});

describe("mode router", () => {
  it("suggests matching modes from a message", () => {
    const exam = suggestModes("I have an exam tomorrow and I feel nervous");
    expect(exam.map((s) => s.modeId)).toContain("exam_nerves");

    const obs = suggestModes("I want to notice what my mind is doing");
    expect(obs.map((s) => s.modeId)).toContain("observation");

    const story = suggestModes("tell me a story");
    expect(story.map((s) => s.modeId)).toContain("story");
  });

  it("returns nothing for empty text", () => {
    expect(suggestModes("")).toEqual([]);
    expect(suggestModes("   ")).toEqual([]);
  });
});

describe("mode analytics (device-local)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("tracks usage, recency and helpful votes", () => {
    recordModeUse("observation");
    recordModeUse("observation");
    recordModeUse("story");
    recordModeDuration("observation", 60000);
    recordModeFeedback("observation", "helpful");

    const stats = getModeStats();
    expect(stats.observation.uses).toBe(2);
    expect(stats.observation.totalMs).toBe(60000);
    expect(stats.observation.helpful).toBe(1);

    const recent = recentModeIds(5);
    expect(recent).toContain("observation");
    expect(recent).toContain("story");
    expect(mostHelpfulModeIds()).toContain("observation");
  });

  it("ignores auto and empty ids", () => {
    recordModeUse("auto");
    recordModeUse("");
    expect(Object.keys(getModeStats())).toHaveLength(0);
  });
});

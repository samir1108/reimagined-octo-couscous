import { beforeEach, describe, expect, it } from "vitest";
import {
  WIDGET_COPY,
  clearCarry,
  copyFor,
  fallbackCopy,
  getLastCarry,
  lintCopy,
  saveCarry,
} from "@/lib/session-shell/widgets/copy";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import {
  clearLifecycle,
  loadLifecycle,
  nextLifecycle,
  saveLifecycle,
  type WidgetLifecycle,
  type WidgetLifecycleEvent,
} from "@/lib/session-shell/widgets/lifecycle";
import { adaptSeconds, pickVariant, resolveTokens, type VariantStat } from "@/lib/session-shell/widgets/adaptation";

describe("widget copy anatomy", () => {
  it("every authored entry passes the seven-line lint", () => {
    for (const [id, copy] of Object.entries(WIDGET_COPY)) {
      expect(lintCopy(copy), id).toEqual([]);
    }
  });

  it("falls back honestly for unauthored widgets", () => {
    const copy = copyFor("not_authored", "Test", "A clear description.");
    expect(lintCopy(copy)).not.toContain("missing_opening");
    expect(lintCopy(copy)).not.toContain("missing_anchor");
  });

  it("rejects missing parts and banned language", () => {
    expect(lintCopy({})).toEqual(
      expect.arrayContaining(["missing_opening", "missing_anchor", "missing_action", "missing_meaning", "missing_carry"]),
    );
    expect(lintCopy(fallbackCopy("Crush your streak!", "x"))).toContain("banned_language");
  });

  it("keeps a carry line across sittings and can clear it", () => {
    clearCarry();
    saveCarry("  I returned to the same word.  ");
    expect(getLastCarry()).toBe("I returned to the same word.");
    clearCarry();
    expect(getLastCarry()).toBeNull();
  });
});

describe("generated copy covers the catalog", () => {
  it("derives a lint-clean seven-line body for all 300 widgets", () => {
    for (const widget of STEP_WIDGETS) {
      expect(lintCopy(copyFor(widget)), widget.id).toEqual([]);
    }
  });
});

describe("widget lifecycle", () => {
  const table: Array<[WidgetLifecycle, WidgetLifecycleEvent, WidgetLifecycle]> = [
    ["offered", "open", "opened"],
    ["opened", "activate", "active"],
    ["active", "pause", "paused"],
    ["paused", "resume", "resumed"],
    ["resumed", "activate", "active"],
    ["active", "interrupt", "interrupted"],
    ["interrupted", "restore", "resumed"],
    ["active", "seal", "sealed"],
    ["paused", "abandon", "abandoned"],
    ["active", "safety", "safety"],
    ["sealed", "reset", "offered"],
  ];

  it.each(table)("%s + %s → %s", (from, event, to) => {
    expect(nextLifecycle(from, event)).toBe(to);
  });

  it("ignores impossible transitions", () => {
    expect(nextLifecycle("sealed", "activate")).toBe("sealed");
    expect(nextLifecycle("offered", "seal")).toBe("offered");
  });

  it("persists per widget and restores the phase", () => {
    clearLifecycle();
    saveLifecycle("w1", "paused", 2);
    expect(loadLifecycle("w1")).toEqual(expect.objectContaining({ state: "paused", phaseReached: 2 }));
    expect(loadLifecycle("w2")).toBeNull();
    clearLifecycle();
    expect(loadLifecycle("w1")).toBeNull();
  });
});

describe("adaptation", () => {
  it("resolves personalization tokens", () => {
    expect(resolveTokens("Level {{vLevel}} · {{gate}} · {{lastLine}}", { vLevel: 4, gate: "night", lastCarry: "I let it wait." })).toBe(
      "Level 4 · night · I let it wait.",
    );
  });

  it("scales duration by energy without breaking the floor", () => {
    expect(adaptSeconds(600, "low")).toBe(510);
    expect(adaptSeconds(600, "medium")).toBe(600);
    expect(adaptSeconds(600, "high")).toBe(630);
    expect(adaptSeconds(15, "low")).toBeGreaterThanOrEqual(15);
  });

  it("picks the better variant, but can explore", () => {
    const stats: VariantStat[] = [
      { variant: "a", started: 10, completed: 4 },
      { variant: "b", started: 10, completed: 8 },
    ];
    expect(pickVariant(stats, 0.2, () => 0.9)).toBe("b");
    expect(pickVariant(stats, 0.2, () => 0.1)).toBe("a");
    expect(pickVariant([], 0.2, () => 0.1)).toBe("a");
  });
});

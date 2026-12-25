import { describe, expect, it } from "vitest";
import {
  filterWidgetChoices,
  findWidgetChoice,
  listWidgetChoices,
  widgetChoiceEngines,
  widgetChoiceFamilies,
} from "@/lib/session-shell/widgets/choice";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { WIDGETS as V2_WIDGETS } from "@/lib/session-shell/widgets-v2/catalog";
import type { SessionStep } from "@/lib/session-shell/types";

const TOTAL = STEP_WIDGETS.length + V2_WIDGETS.length;

describe("widget chooser data", () => {
  it("offers every curated widget and nothing else", () => {
    expect(listWidgetChoices()).toHaveLength(TOTAL);
    expect(new Set(listWidgetChoices().map((w) => w.id)).size).toBe(TOTAL);
  });

  it("groups every widget into a real family and engine", () => {
    const families = widgetChoiceFamilies();
    const engines = widgetChoiceEngines();
    expect(families.length).toBeGreaterThanOrEqual(11);
    expect(engines.length).toBeGreaterThanOrEqual(11);
    for (const family of families) {
      expect(listWidgetChoices().some((w) => w.family === family), family).toBe(true);
    }
  });

  it("filters by family without leaking other families", () => {
    const devoted = filterWidgetChoices({ family: "devotion" });
    expect(devoted.length).toBeGreaterThan(0);
    expect(devoted.every((w) => w.family === "devotion")).toBe(true);
    expect(filterWidgetChoices({ family: "all" })).toHaveLength(TOTAL);

    for (const family of widgetChoiceFamilies()) {
      expect(filterWidgetChoices({ family })).toHaveLength(
        listWidgetChoices().filter((w) => w.family === family).length,
      );
    }
  });

  it("filters by engine without leaking other engines", () => {
    for (const engine of widgetChoiceEngines()) {
      const matches = filterWidgetChoices({ engine });
      expect(matches.length, engine).toBeGreaterThan(0);
      expect(matches.every((w) => w.engine === engine), engine).toBe(true);
    }
  });

  it("searches name, engine, family and copy", () => {
    const water = filterWidgetChoices({ query: "water" });
    expect(water.length).toBeGreaterThan(0);
    for (const w of water) {
      expect(`${w.label} ${w.description} ${w.id}`.toLowerCase()).toContain("water");
    }
    expect(filterWidgetChoices({ query: "japa" }).length).toBeGreaterThan(0);
    expect(filterWidgetChoices({ query: "no such practice exists" })).toHaveLength(0);
  });

  it("resolves a lookup by id, and knows a miss", () => {
    expect(findWidgetChoice("breath_natural")?.engine).toBe("observation");
    expect(findWidgetChoice("nope")).toBeNull();
    expect(findWidgetChoice(null)).toBeNull();
  });
});

describe("reader's choice outranks the plan", () => {
  const step: SessionStep = {
    kind: "practice",
    title: "Body scan",
    est_minutes: 5,
    params: { family: "body", widgetId: "body_scan_sensation" },
  };

  it("uses the chosen widget for the step", () => {
    const base = resolveStepWidget(step);
    expect(base?.definition.id).toBe("body_scan_sensation");

    const forced = resolveStepWidget(step, "gratitude_detail_effort");
    expect(forced?.definition.id).toBe("gratitude_detail_effort");
    expect(forced?.definition.engine).toBe("writing");
    expect(forced?.source).toBe("explicit");
  });

  it("ignores a retired or unknown choice and falls back to the plan", () => {
    const forced = resolveStepWidget(step, "retired_widget_id");
    expect(forced?.definition.id).toBe("body_scan_sensation");
  });
});
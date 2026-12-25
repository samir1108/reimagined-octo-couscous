import { describe, it, expect } from "vitest";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import { getStepWidget, STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import { CORE_WIDGET_DEFAULTS } from "@/lib/session-shell/widgets/authoredCatalog";
import type { SessionStep, StepKind } from "@/lib/session-shell/types";

function step(partial: Partial<SessionStep> & { kind: StepKind }): SessionStep {
  return {
    title: "Test step",
    est_minutes: 3,
    ...partial,
  };
}

describe("resolveStepWidget", () => {
  it("honours an explicit widgetId", () => {
    const resolved = resolveStepWidget(
      step({ kind: "practice", params: { widgetId: "neti_neti_attention", durationSeconds: 600 } }),
    );
    expect(resolved?.definition.id).toBe("neti_neti_attention");
    expect(resolved?.source).toBe("explicit");
    expect(resolved?.overrides.durationSeconds).toBe(600);
  });

  it("falls back to the kind default when widgetId is unknown", () => {
    const resolved = resolveStepWidget(
      step({ kind: "gratitude", params: { widgetId: "not_a_widget" } }),
    );
    expect(resolved?.definition.id).toBe("gratitude_detail_effort");
    expect(resolved?.source).toBe("kind");
  });

  it("resolves practice steps by family", () => {
    expect(resolveStepWidget(step({ kind: "practice", params: { family: "bhakti" } }))?.definition.id).toBe("japa_count_effort");
    expect(resolveStepWidget(step({ kind: "practice", params: { family: "tantra" } }))?.definition.id).toBe("inquiry_body_sensation");
  });

  it("carries step params into the widget config", () => {
    const resolved = resolveStepWidget(
      step({
        kind: "free_write",
        script: ["Say it plainly."],
        params: { widgetId: "write_free_page", durationSeconds: 240, prompts: ["What I cannot say out loud"], minChars: 40 },
      }),
    );
    expect(resolved?.definition.id).toBe("write_free_page");
    expect(resolved?.overrides.durationSeconds).toBe(240);
    expect(resolved?.overrides.prompts).toEqual(["What I cannot say out loud"]);
    expect(resolved?.overrides.minChars).toBe(40);
  });

  it("maps every session step kind, including chat kinds, to the new widget catalog", () => {
    const kinds: StepKind[] = [
      "wisdom-read", "breathwork", "journal", "micro-act", "reflection",
      "guide-chat", "practice", "temple-chat", "witness", "silent_sit",
      "body_scan", "gratitude", "loving_kindness", "forgiveness", "movement",
      "walking", "yoga_asana", "sound_bath", "mantra", "visualization",
      "scripture", "affirmation", "contemplation", "noticing", "stretching",
      "tai_chi", "balance", "free_write", "plan",
    ];
    for (const kind of kinds) {
      const resolved = resolveStepWidget(step({ kind }));
      expect(resolved, kind).not.toBeNull();
      expect(getStepWidget(resolved!.definition.id), kind).toBeDefined();
    }
  });

  it("routes retired widget IDs to the new catalog", () => {
    expect(getStepWidget("neti_neti")?.id).not.toBe("neti_neti");
    expect(getStepWidget("japa_108")?.id).not.toBe("japa_108");
    expect(getStepWidget("japa_54")?.id).not.toBe("japa_54");
    expect(getStepWidget("breath_counting")?.id).not.toBe("breath_counting");
    expect(getStepWidget("breath_pause")?.id).not.toBe("breath_pause");
    expect(getStepWidget("body_gratitude")?.id).not.toBe("body_gratitude");
  });

  it("provides an authored default for each widget family", () => {
    for (const id of Object.values(CORE_WIDGET_DEFAULTS)) {
      expect(getStepWidget(id)?.id).toBe(id);
    }
  });

  it("keeps widget ids unique", () => {
    const ids = STEP_WIDGETS.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ships 300 new widgets and excludes chat engines", () => {
    expect(STEP_WIDGETS.length).toBeGreaterThanOrEqual(300);
    for (const widget of STEP_WIDGETS) {
      expect(widget.label.trim().length, widget.id).toBeGreaterThan(0);
      expect(widget.description.trim().length, widget.id).toBeGreaterThan(0);
      expect(widget.durationSeconds, widget.id).toBeGreaterThan(0);
      expect(widget.engine, widget.id).not.toBe("chat");
    }
  });
});

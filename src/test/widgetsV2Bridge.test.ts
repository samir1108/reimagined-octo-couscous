import { describe, expect, it } from "vitest";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import {
  getV2BridgeDefinition,
  listV2BridgeDefinitions,
  V2_PREFIX,
} from "@/lib/session-shell/widgets/v2Bridge";
import { filterWidgetChoices, findWidgetChoice, listWidgetChoices } from "@/lib/session-shell/widgets/choice";
import { WIDGETS as V2_WIDGETS } from "@/lib/session-shell/widgets-v2/catalog";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import type { SessionStep } from "@/lib/session-shell/types";

const step: SessionStep = {
  kind: "practice",
  title: "Practice",
  est_minutes: 5,
  params: {},
};

describe("v2 widget bridge", () => {
  it("gives every v2 widget a unique prefixed chooser id", () => {
    const defs = listV2BridgeDefinitions();
    expect(defs).toHaveLength(V2_WIDGETS.length);
    const ids = defs.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith(V2_PREFIX)).toBe(true);
    for (const def of defs) expect(def.engine).toBe("v2");
  });

  it("resolves an explicit v2-only id, prefixed or not", () => {
    const bare = resolveStepWidget({ ...step, params: { widgetId: "energy_slider" } });
    expect(bare?.definition.engine).toBe("v2");
    expect(bare?.definition.id).toBe(`${V2_PREFIX}energy_slider`);

    const prefixed = resolveStepWidget({ ...step, params: { widgetId: "v2:energy_slider" } });
    expect(prefixed?.definition.id).toBe(`${V2_PREFIX}energy_slider`);
  });

  it("resolves every v2 id through the prefix, including ids shared with v1", () => {
    // open_awareness exists in both catalogs; bare id stays v1, prefix forces v2.
    const v1 = resolveStepWidget({ ...step, params: { widgetId: "open_awareness" } });
    expect(v1?.definition.engine).not.toBe("v2");
    const v2 = resolveStepWidget({ ...step, params: { widgetId: "v2:open_awareness" } });
    expect(v2?.definition.engine).toBe("v2");
  });

  it("honours a forced v2 choice over the plan's v1 pick", () => {
    const forced = resolveStepWidget(
      { ...step, params: { family: "breath", widgetId: "breath_natural" } },
      "v2:breath_hold",
    );
    expect(forced?.definition.engine).toBe("v2");
    expect(forced?.source).toBe("explicit");
  });

  it("exposes v2 widgets in the chooser alongside the curated catalog", () => {
    const all = listWidgetChoices();
    expect(all.length).toBe(STEP_WIDGETS.length + V2_WIDGETS.length);
    const v2Only = filterWidgetChoices({ engine: "v2" });
    expect(v2Only.length).toBe(V2_WIDGETS.length);
    expect(findWidgetChoice("v2:tension_heatmap")?.engine).toBe("v2");
    expect(findWidgetChoice("v2:not_a_widget")).toBeNull();
  });

  it("looks up raw and prefixed ids identically", () => {
    expect(getV2BridgeDefinition("breath_hold")?.id).toBe("v2:breath_hold");
    expect(getV2BridgeDefinition("v2:breath_hold")?.id).toBe("v2:breath_hold");
    expect(getV2BridgeDefinition("definitely_missing")).toBeNull();
  });
});

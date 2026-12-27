import { describe, expect, it } from "vitest";
import {
  WIDGETS,
  getWidgetDef,
  implementedWidgets,
  searchWidgets,
  widgetsByFamily,
} from "@/lib/session-shell/widgets-v2/catalog";
import { FAMILY_META, type WidgetSlot } from "@/lib/session-shell/widgets-v2/types";
import { WIDGET_REGISTRY } from "@/components/session-shell/widgets-v2/implementations";

describe("widgets v2 catalog", () => {
  it("has unique ids and a deep catalog", () => {
    const ids = WIDGETS.map((widget) => widget.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(WIDGETS.length).toBeGreaterThan(120);
  });

  it("fills every family", () => {
    for (const family of Object.keys(FAMILY_META)) {
      expect(widgetsByFamily(family as keyof typeof FAMILY_META).length, family).toBeGreaterThan(0);
    }
  });

  it("covers every slot", () => {
    const slots: WidgetSlot[] = ["arrive", "attune", "work", "release", "integrate", "seal"];
    for (const slot of slots) {
      expect(WIDGETS.some((widget) => widget.slots.includes(slot)), slot).toBe(true);
    }
  });

  it("matches implemented flags to renderers", () => {
    const implemented = implementedWidgets();
    expect(implemented.length).toBe(WIDGETS.length);
    for (const widget of implemented) {
      expect(WIDGET_REGISTRY[widget.id], widget.id).toBeTruthy();
    }
    for (const id of Object.keys(WIDGET_REGISTRY)) {
      expect(getWidgetDef(id)?.implemented, id).toBe(true);
    }
  });

  it("searches by name and family", () => {
    expect(searchWidgets("gratitude").some((widget) => widget.id === "gratitude_list")).toBe(true);
    expect(searchWidgets("breath").every((widget) => widget.id.includes("breath") || widget.family === "breath" || widget.description.toLowerCase().includes("breath"))).toBe(true);
  });

  it("adds a consciousness family of bespoke and generated widgets", () => {
    expect(Object.keys(FAMILY_META)).toContain("consciousness");
    const widgets = widgetsByFamily("consciousness");
    expect(widgets.length).toBeGreaterThanOrEqual(14);
    expect(widgets.map((widget) => widget.id)).toContain("cosmic_breath");
    for (const def of widgets) {
      expect(WIDGET_REGISTRY[def.id], def.id).toBeTruthy();
    }
  });

  it("keeps aftercare ids resolvable", () => {
    for (const widget of WIDGETS) {
      for (const id of widget.aftercare ?? []) {
        expect(getWidgetDef(id), `${widget.id} -> ${id}`).toBeTruthy();
      }
    }
  });
});

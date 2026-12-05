import { describe, expect, it } from "vitest";
import { CORE_STEP_WIDGETS } from "@/lib/session-shell/widgets/authoredCatalog";
import {
  WIDGET_CATALOG_VERSION,
  isCurrentPlan,
  stampPlan,
} from "@/lib/session-shell/planVersion";

describe("session plan versioning", () => {
  it("pins the version to the live curated catalog size", () => {
    expect(WIDGET_CATALOG_VERSION).toBe(CORE_STEP_WIDGETS.length);
    expect(WIDGET_CATALOG_VERSION).toBe(300);
  });

  it("accepts a plan stamped with the live catalog version", () => {
    const plan = stampPlan({ id: "abc", intent: "settle", intro: "", steps: [] });
    expect(plan._meta.catalogVersion).toBe(WIDGET_CATALOG_VERSION);
    expect(isCurrentPlan(plan)).toBe(true);
  });

  it("rejects a plan from an older catalog, so it is never resumed", () => {
    const old = { id: "abc", steps: [], _meta: { catalogVersion: WIDGET_CATALOG_VERSION - 1 } };
    expect(isCurrentPlan(old)).toBe(false);
    expect(isCurrentPlan({ id: "abc", steps: [] })).toBe(false);
    expect(isCurrentPlan(null)).toBe(false);
    expect(isCurrentPlan(undefined)).toBe(false);
  });

  it("preserves existing meta while stamping", () => {
    const plan = stampPlan({ id: "abc", steps: [], _meta: { composedBy: "compose-session-v3", spineId: "s1" } });
    expect(plan._meta.composedBy).toBe("compose-session-v3");
    expect(plan._meta.spineId).toBe("s1");
    expect(plan._meta.catalogVersion).toBe(WIDGET_CATALOG_VERSION);
    // Stamping is a new object, not a mutation of the input.
    const input = { id: "abc", steps: [], _meta: {} as Record<string, unknown> };
    stampPlan(input);
    expect(input._meta.catalogVersion).toBeUndefined();
  });
});
// JOURNAL V12 — regression guard: every method must live in its declared family.
// A builder bug once labelled every method family "observation", silently
// breaking family filtering across the UI.

import { describe, it, expect } from "vitest";
import {
  EXPLORATION_METHODS,
  EXPLORATION_FAMILIES,
  methodsByFamily,
  getExplorationMethod,
} from "@/data/journal/explorationRegistry";

describe("exploration family assignment", () => {
  it("family totals add up to the registry total", () => {
    const total = EXPLORATION_FAMILIES.reduce((sum, f) => sum + methodsByFamily(f.id).length, 0);
    expect(total).toBe(EXPLORATION_METHODS.length);
  });

  it("every method's family is a known family", () => {
    const valid = new Set(EXPLORATION_FAMILIES.map((f) => f.id));
    for (const m of EXPLORATION_METHODS) {
      expect(valid.has(m.family)).toBe(true);
    }
  });

  it("families that were previously mislabelled now hold their own methods", () => {
    expect(methodsByFamily("self_inquiry").length).toBeGreaterThan(10);
    expect(methodsByFamily("neti_neti").length).toBeGreaterThan(10);
    expect(methodsByFamily("emotional").length).toBeGreaterThan(10);
    expect(methodsByFamily("cognitive").length).toBeGreaterThan(10);
    expect(methodsByFamily("memory").length).toBeGreaterThan(10);
    expect(methodsByFamily("integration").length).toBeGreaterThan(10);
  });

  it("family prefixes resolve to the right family", () => {
    expect(getExplorationMethod("who_am_i")?.family).toBe("self_inquiry");
    expect(getExplorationMethod("i_am_not_this_thought")?.family).toBe("neti_neti");
    expect(getExplorationMethod("understand_anger")?.family).toBe("emotional");
    expect(getExplorationMethod("thought_deconstruction")?.family).toBe("cognitive");
    expect(getExplorationMethod("revisit_memory")?.family).toBe("memory");
    expect(getExplorationMethod("what_did_i_discover")?.family).toBe("integration");
    expect(getExplorationMethod("observe_breath")?.family).toBe("observation");
  });

  it("methodsByFamily only returns that family", () => {
    for (const fam of EXPLORATION_FAMILIES) {
      const methods = methodsByFamily(fam.id);
      expect(methods.every((m) => m.family === fam.id)).toBe(true);
    }
  });
});
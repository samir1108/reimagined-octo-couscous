// JOURNAL V12 — exploration registry tests
import { describe, it, expect } from "vitest";
import {
  EXPLORATION_METHODS,
  EXPLORATION_METHOD_COUNT,
  EXPLORATION_FAMILIES,
  getExplorationMethod,
  methodsByFamily,
  searchExplorations,
} from "@/data/journal/explorationRegistry";

describe("exploration registry", () => {
  it("has 300+ methods", () => {
    expect(EXPLORATION_METHOD_COUNT).toBeGreaterThan(300);
  });

  it("every method has a unique id", () => {
    const ids = EXPLORATION_METHODS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every method has the required fields", () => {
    for (const m of EXPLORATION_METHODS) {
      expect(m.id).toBeTruthy();
      expect(m.family).toBeTruthy();
      expect(m.title).toBeTruthy();
      expect(m.invitation).toBeTruthy();
      expect(m.interaction).toBeTruthy();
      expect(m.guideNotes).toBeTruthy();
      expect(Array.isArray(m.tags)).toBe(true);
    }
  });

  it("every family has methods", () => {
    for (const fam of EXPLORATION_FAMILIES) {
      expect(methodsByFamily(fam.id).length).toBeGreaterThan(5);
    }
  });

  it("core spec methods exist", () => {
    expect(getExplorationMethod("observe_thought")?.title).toBe("Observe a Thought");
    expect(getExplorationMethod("who_am_i")?.title).toBe("Who Am I?");
    expect(getExplorationMethod("i_am_not_this_thought")?.title).toBe("I Am Not This Thought");
    expect(getExplorationMethod("understand_anger")?.title).toBe("Understand Anger");
    expect(getExplorationMethod("what_did_i_discover")?.title).toBe("What Did I Discover?");
  });

  it("neti neti methods invite inquiry, not suppression", () => {
    const neti = methodsByFamily("neti_neti");
    expect(neti.length).toBeGreaterThan(10);
    expect(neti[0].interaction).toBe("neti_neti");
  });

  it("search finds methods by title and query", () => {
    expect(searchExplorations("observe").length).toBeGreaterThan(1);
    expect(searchExplorations("who am i").length).toBeGreaterThan(0);
    expect(searchExplorations("neti").length).toBeGreaterThan(1);
  });
});
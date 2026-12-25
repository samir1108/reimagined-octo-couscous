import { describe, expect, it } from "vitest";

import { getLoopName, getLoopNames } from "@/lib/onboarding/getLoopName";

describe("getLoopName", () => {
  it("resolves canonical catalog names", () => {
    expect(getLoopName("SOC001")).toBe("Social Chameleon");
    expect(getLoopName("VAL002")).toBe("Perfectionism");
    expect(getLoopName("IDN001")).toBe("Fixed Identity Lock");
    expect(getLoopName("VAL001")).toBe("People-Pleasing");
    expect(getLoopName("EMO010")).toBe("Loneliness Loop");
    expect(getLoopName("PRD001")).toBe("Busy-ness Addiction");
  });

  it("resolves codes only in the knowledge graph", () => {
    expect(getLoopName("SPR004")).toBe("Spiritual Bypassing");
    expect(getLoopName("AVD119")).toBe("Work Escape");
  });

  it("falls back to the raw code only when the loop is unknown", () => {
    expect(getLoopName("ZZZ999")).toBe("ZZZ999");
    expect(getLoopName("")).toBe("");
  });

  it("resolves a list of codes without raw codes", () => {
    expect(getLoopNames(["SOC001", "VAL002", "IDN001"])).toEqual([
      "Social Chameleon",
      "Perfectionism",
      "Fixed Identity Lock",
    ]);
  });
});

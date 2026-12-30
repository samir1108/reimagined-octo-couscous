import { describe, expect, it } from "vitest";
import { buildPracticeId, isPracticeId, parsePracticeId } from "./ids";

describe("practice ids", () => {
  it("builds and parses ids round-trip", () => {
    const id = buildPracticeId("observation", "L2", 3);
    expect(id).toBe("observation:L2:3");
    expect(parsePracticeId(id)).toEqual({ domainId: "observation", level: "L2", index: 3 });
    expect(isPracticeId(id)).toBe(true);
  });

  it("rejects malformed ids", () => {
    expect(parsePracticeId("observation:L2")).toBeNull();
    expect(parsePracticeId("observation:L9:1")).toBeNull();
    expect(parsePracticeId("observation:L2:0")).toBeNull();
    expect(parsePracticeId(":L2:1")).toBeNull();
    expect(isPracticeId("observation-L2-1")).toBe(false);
  });

  it("validates inputs when building", () => {
    expect(() => buildPracticeId("", "L0", 1)).toThrow();
    expect(() => buildPracticeId("observation", "L0", 0)).toThrow();
    expect(() => buildPracticeId("observation", "L0", 1.5)).toThrow();
  });
});

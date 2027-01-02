import { describe, expect, it } from "vitest";
import { buildPracticeId, isPracticeId, parsePracticeId } from "./ids";

describe("practice ids", () => {
  it("builds and parses ids round-trip", () => {
    const id = buildPracticeId("ramana", "L2", 3);
    expect(id).toBe("ramana:L2:3");
    expect(parsePracticeId(id)).toEqual({ domainId: "ramana", level: "L2", index: 3 });
    expect(isPracticeId(id)).toBe(true);
  });

  it("rejects malformed ids", () => {
    expect(parsePracticeId("ramana:L2")).toBeNull();
    expect(parsePracticeId("ramana:L9:1")).toBeNull();
    expect(parsePracticeId("ramana:L2:0")).toBeNull();
    expect(parsePracticeId(":L2:1")).toBeNull();
    expect(isPracticeId("ramana-L2-1")).toBe(false);
  });

  it("validates inputs when building", () => {
    expect(() => buildPracticeId("", "L0", 1)).toThrow();
    expect(() => buildPracticeId("ramana", "L0", 0)).toThrow();
    expect(() => buildPracticeId("ramana", "L0", 1.5)).toThrow();
  });
});

import { describe, expect, it } from "vitest";
import { getUniversePractices, getUniversePracticesByDomain, getUniversePracticeById } from "./library";
import { searchPractices } from "./search";

describe("practice performance guards", () => {
  it("caches the constructed library", () => {
    const first = getUniversePractices();
    const second = getUniversePractices();
    expect(second).toBe(first);
    expect(getUniversePracticesByDomain()).toBe(getUniversePracticesByDomain());
    expect(getUniversePracticeById("observation:L0:1")).toBeTruthy();
  });

  it("answers 20 search queries quickly after indexing", () => {
    searchPractices("", {}, 1);
    const start = performance.now();
    for (let index = 0; index < 20; index += 1) {
      searchPractices(
        index % 2 === 0 ? "breath" : "focus",
        { level: index % 3 === 0 ? "L0" : null },
        20,
      );
    }
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(3000);
  });
});

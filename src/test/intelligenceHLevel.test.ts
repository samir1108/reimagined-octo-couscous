import { describe, expect, it } from "vitest";

import {
  EMPTY_H,
  H_DOMAINS,
  H_DOMAIN_LABELS,
  domainExtremes,
  hLevelSummary,
  isNarrow,
  lapsedDomains,
  observeH,
  overallBreadth,
  untouchedDomains,
  type SittingDomains,
} from "@/lib/intelligence/hLevel";

const sitting = (domains: string[], weights: number[], day = 1): SittingDomains => ({
  domains: domains as never,
  weights,
  observedAt: `2026-12-${String(day).padStart(2, "0")}T10:00:00Z`,
});

/** Feed a sequence of sittings. */
function feed(sittings: SittingDomains[]) {
  let state = EMPTY_H;
  for (const s of sittings) state = observeH(state, s);
  return state;
}

describe("eight independent domains", () => {
  it("declares all eight with labels", () => {
    expect(H_DOMAINS).toHaveLength(8);
    for (const domain of H_DOMAINS) expect(H_DOMAIN_LABELS[domain].length).toBeGreaterThan(2);
  });

  it("starts empty everywhere", () => {
    expect(overallBreadth(EMPTY_H)).toBe(0);
    expect(untouchedDomains(EMPTY_H)).toHaveLength(8);
    expect(hLevelSummary(EMPTY_H)).toBeNull();
  });
});

describe("breadth, not depth", () => {
  it("stays zero for a domain a sitting never reached", () => {
    const state = feed([sitting(["cognitive"], [1], 1)]);
    expect(state.domains.cognitive.touches).toBe(1);
    expect(state.domains.emotional.touches).toBe(0);
    expect(state.domains.emotional.breadth).toBe(0);
  });

  it("does not count a glancing touch as practice", () => {
    // One sitting, most of it emotional, a sliver cognitive. Breadth means
    // "in practice", and one sitting of a 10% share is not that.
    const state = feed([sitting(["emotional", "cognitive"], [0.9, 0.1], 1)]);
    expect(state.domains.emotional.breadth).toBe(0);
    expect(state.domains.cognitive.breadth).toBe(0);
    expect(state.domains.emotional.touches).toBe(1);
  });

  it("rises when a domain keeps being reached with real weight", () => {
    const one = feed([sitting(["physical"], [1], 1)]);
    const many = feed([1, 2, 3, 4, 5, 6].map((d) => sitting(["physical"], [1], d)));
    expect(one.domains.physical.breadth).toBe(0);
    expect(many.domains.physical.breadth).toBeGreaterThan(0.5);
  });

  it("decays a domain that stops being reached", () => {
    const active = feed([1, 2, 3, 4, 5].map((d) => sitting(["physical"], [1], d)));
    const stopped = feed([
      ...Array.from({ length: 5 }, (_, i) => sitting(["physical"], [1], i + 1)),
      ...Array.from({ length: 8 }, (_, i) => sitting(["cognitive"], [1], 10 + i)),
    ]);
    expect(stopped.domains.physical.breadth).toBeLessThan(active.domains.physical.breadth);
  });
});

describe("overall breadth", () => {
  it("counts domains in practice, not the mean of each", () => {
    // Narrow: one domain, practised deeply. Wide: four domains reached
    // interleaved, so all four stay inside the recency window.
    const narrow = feed([1, 2, 3, 4, 5, 6].map((d) => sitting(["cognitive"], [1], d)));
    const wide = feed(
      Array.from({ length: 6 }, (_, round) =>
        sitting(["cognitive", "emotional", "physical", "relational"], [1, 1, 1, 1], round + 1),
      ),
    );
    expect(overallBreadth(narrow)).toBeLessThan(overallBreadth(wide));
    // A single deep domain is not half-developed.
    expect(overallBreadth(narrow)).toBeLessThan(0.375);
    // Every domain in the wide case is practised.
    for (const domain of ["cognitive", "emotional", "physical", "relational"] as const) {
      expect(wide.domains[domain].breadth, domain).toBeGreaterThan(0);
    }
  });

  it("flags narrowness once there is enough history", () => {
    const narrow = feed([1, 2, 3, 4, 5].map((d) => sitting(["cognitive"], [1], d)));
    expect(isNarrow(narrow)).toBe(true);
    expect(isNarrow(EMPTY_H)).toBe(false);
  });
});

describe("what the summary says", () => {
  it("names the untouched domains", () => {
    // A practice that only ever reaches two domains: the summary says what is
    // live and what is not, rather than flattening it to one number.
    const state = feed([1, 2, 3].map((d) => sitting(["cognitive", "emotional"], [1, 1], d)));
    const summary = hLevelSummary(state);
    expect(summary).toBeTruthy();
    expect(untouchedDomains(state)).toContain("physical");
  });

  it("confirms when all eight are in practice", () => {
    // Interleaved, so every domain stays inside the six-sitting window.
    const state = feed(
      Array.from({ length: 3 }, (_, round) => sitting(H_DOMAINS, H_DOMAINS.map(() => 1), round + 1)),
    );
    expect(untouchedDomains(state)).toEqual([]);
    expect(hLevelSummary(state)).toContain("All eight domains");
  });

  it("reads a rotated practice as practising the domains in its window", () => {
    // A reader cycling all eight: only the recent ones are in practice, and
    // saying otherwise would be claiming a breadth the window does not support.
    const rotated = feed(
      H_DOMAINS.flatMap((domain, i) =>
        Array.from({ length: 3 }, (_, k) => sitting([domain], [1], i * 3 + k + 1)),
      ),
    );
    const inPractice = H_DOMAINS.filter((d) => rotated.domains[d].breadth > 0);
    expect(inPractice.length).toBeGreaterThan(0);
    expect(inPractice.length).toBeLessThan(8);
    expect(overallBreadth(rotated)).toBeLessThan(1);
    // The domains the reader stopped touching fall out of practice.
    expect(rotated.domains.cognitive.touches).toBe(0);
});

  it("names the strongest domain", () => {
    const state = feed([1, 2, 3, 4].map((d) => sitting(["physical"], [1], d)));
    expect(domainExtremes(state).strongest).toBe("physical");
  });
});

describe("lapsed domains", () => {
  it("reports a domain that has gone quiet", () => {
    // Touched once early, then never again: breadth is 0 and the reading is old,
    // so it counts as lapsed rather than as in practice.
    const state = feed([
      sitting(["physical"], [1], 1),
      ...Array.from({ length: 12 }, (_, i) => sitting(["cognitive"], [1], 2 + i)),
    ]);
    expect(state.domains.physical.breadth).toBe(0);
    expect(untouchedDomains(state)).toContain("physical");
  });
});
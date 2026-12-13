import { describe, expect, it } from "vitest";

import {
  EMPTY_BODY,
  MIN_REGION_OBSERVATIONS,
  bodySummary,
  contextForLine,
  observeBody,
  parseBodyLine,
  reliableLinks,
  reliableRegions,
  type BodyRegion,
  type RegionObservation,
} from "@/lib/session/compose/bodyModel";

const line = (text: string, tagged = false): RegionObservation =>
  parseBodyLine(text, "2026-12-01T10:00:00Z", tagged);

/** Feed a sequence of sentences. */
function feed(sentences: string[]) {
  let state = EMPTY_BODY;
  for (const s of sentences) state = observeBody(state, line(s));
  return state;
}

describe("reading one sentence", () => {
  it("finds the region and the sensation", () => {
    const parsed = parseBodyLine("My shoulders feel heavy.", "t");
    expect(parsed.region).toBe("shoulders");
    expect(parsed.sensation).toBe("heavy");
  });

  it("prefers the longest region match", () => {
    // "whole body" must beat "body" matching nothing and "belly".
    expect(parseBodyLine("My whole body feels tense.", "t").region).toBe("whole_body");
  });

  it("reads a negated sensation as its opposite", () => {
    const parsed = parseBodyLine("My jaw is not tight anymore.", "t");
    expect(parsed.region).toBe("jaw");
    expect(parsed.sensation).toBe("relaxed");
  });

  it("returns unspecified rather than guessing", () => {
    const parsed = parseBodyLine("", "t");
    expect(parsed.region).toBe("unspecified");
    expect(parsed.sensation).toBe("unspecified");
  });

  it("keeps the reader's own words verbatim", () => {
    const parsed = parseBodyLine("  A dull weight behind my eyes.  ", "t");
    expect(parsed.quote).toBe("A dull weight behind my eyes.");
  });

  it("distinguishes several regions cleanly", () => {
    const cases: Array<[string, BodyRegion]> = [
      ["My chest felt tight", "chest"],
      ["There was a knot in my stomach", "stomach"],
      ["My feet are restless", "feet"],
      ["Tension across my back", "back"],
      ["My throat was closed", "throat"],
    ];
    for (const [text, region] of cases) {
      expect(parseBodyLine(text, "t").region, text).toBe(region);
    }
  });
});

describe("the context a reading happens in", () => {
  it("names work when it is work", () => {
    expect(contextForLine("heavy whenever I think about the deadline at work")).toBe("work");
  });

  it("names conflict when it is conflict", () => {
    expect(contextForLine("tight after the argument with my sister")).toBe("conflict");
  });

  it("returns null when nothing is indicated", () => {
    expect(contextForLine("a general sense of unease")).toBeNull();
  });
});

describe("accumulating a body map", () => {
  it("holds nothing back when there is one reading", () => {
    const state = feed(["Shoulders heavy."]);
    expect(state.observations).toBe(1);
    expect(reliableRegions(state)).toEqual([]);
  });

  it("names a region once it has enough support", () => {
    const state = feed([
      "My shoulders feel heavy",
      "Shoulders tight again today",
      "Same heaviness in the shoulders",
    ]);
    const regions = reliableRegions(state);
    expect(regions).toHaveLength(1);
    expect(regions[0].region).toBe("shoulders");
    expect(regions[0].sensations[0].sensation).toBe("heavy");
    expect(bodySummary(state)).toContain("shoulders");
  });

  it("links a region to its context", () => {
    const state = feed([
      "Shoulders heavy thinking about work",
      "Heavy shoulders before the meeting at work",
      "Same heaviness in the shoulders, work again",
    ]);
    const links = reliableLinks(state);
    expect(links.length).toBeGreaterThanOrEqual(1);
    expect(links[0].context).toBe("work");
    expect(bodySummary(state)).toContain("work");
  });

  it("does not link from a single mention", () => {
    const state = feed(["shoulders heavy at work"]);
    expect(reliableLinks(state)).toEqual([]);
    expect(bodySummary(state)).toBeNull();
  });

  it("counts the sensations it saw, most frequent first", () => {
    const state = feed([
      "Jaw tight",
      "Jaw clenched",
      "Jaw tight again",
    ]);
    const top = reliableRegions(state)[0];
    expect(top.sensations[0]).toEqual({ sensation: "tight", count: 2 });
    expect(top.sensations[1].sensation).toBe("clenched");
  });

  it("lowers a region's reliability when it reads open", () => {
    const state = feed([
      "Shoulders heavy once",
      "My shoulders felt open and relaxed",
    ]);
    const belief = state.regions.shoulders;
    expect(belief.reliability).toBeLessThan(0.4);
  });

  it("says nothing rather than guessing a pattern", () => {
    expect(bodySummary(feed(["shoulders heavy at work"]))).toBeNull();
  });

  it("tracks awareness separately from any one region", () => {
    const typed = feed(["tight shoulders"]);
    const tagged = (() => {
      let state = EMPTY_BODY;
      state = observeBody(state, parseBodyLine("tight shoulders", "2026-12-01T10:00:00Z", true));
      return state;
    })();
    // A tagged report shows more deliberate noticing.
    expect(tagged.awareness).toBeGreaterThan(typed.awareness);
  });

  it("ignores a line with no region at all", () => {
    const state = feed(["I feel uneasy"]);
    expect(state.observations).toBe(0);
    expect(bodySummary(state)).toBeNull();
  });

  it("exports the evidence floor it uses", () => {
    expect(MIN_REGION_OBSERVATIONS).toBe(3);
  });
});
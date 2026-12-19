import { describe, expect, it } from "vitest";

import { LOOPS } from "@/data/loops";
import { personaIntent } from "@/lib/persona/engine";
import { validateGenome } from "@/lib/session/genome/genome";
import {
  describeGenomeInput,
  domainFromIntent,
  genomeFromContext,
  genomeFromPersona,
  loopFromIntent,
} from "@/lib/session/genome/wire";

/**
 * E4 — the genomic wire. The Living Human Model's development profile and the
 * reader's words become a genome: intent → domain → theme → state → genome.
 */

describe("E4 genome wire", () => {
  it("reads the life domain from the reader's words, defaulting to growth", () => {
    expect(domainFromIntent("I can't focus at work and my boss keeps pinging")).toBe("work");
    expect(domainFromIntent("argument with my partner last night")).toBe("relationship");
    expect(domainFromIntent("money worries keep looping")).toBe("money");
    expect(domainFromIntent("I can't sleep and my body feels tense")).toBe("health");
    expect(domainFromIntent("I want to feel more devotion")).toBe("spirit");
    expect(domainFromIntent("")).toBe("growth");
    expect(domainFromIntent("something feels off")).toBe("growth");
  });

  it("finds a loop the reader explicitly named, and nothing for vague text", () => {
    const loop = LOOPS[0];
    expect(loopFromIntent(`I keep falling into ${loop.name}`)?.id).toBe(loop.id);
    expect(loopFromIntent("zzqx qqqq")).toBeUndefined();
    expect(loopFromIntent("")).toBeUndefined();
  });

  it("builds a deterministic genome from context with normalized gate/energy", () => {
    const base = {
      intent: "",
      gate: "evening",
      energy: "low",
      minutes: 8,
      band: 4,
      observationLevel: 3,
      selfInquiryLevel: 2,
    };
    const a = genomeFromContext(base);
    const b = genomeFromContext({ ...base });
    expect(a.id).toBe(b.id);
    expect(a.seed).toBe(b.seed);
    expect(a.state.domain).toBe("growth");
    expect(a.state.gate).toBe("evening");
    expect(a.state.energy).toBe("low");
    expect(a.state.minutes).toBe(8);
    expect(a.theme).toEqual({
      kind: "universe",
      id: "integration",
      label: "Integration and Transformation",
    });
    expect(a.mode).toBe("sequence");
    expect(validateGenome(a).ok).toBe(true);
    expect(describeGenomeInput(a)).toContain(a.id);
  });

  it("normalizes unknown gate/energy and clamps minutes", () => {
    const oddly = genomeFromContext({
      intent: "",
      gate: "teatime",
      energy: "exhausted",
      minutes: 999,
    });
    expect(oddly.state.gate).toBe("any");
    expect(oddly.state.energy).toBe("medium");
    expect(oddly.state.minutes).toBe(180);
    expect(oddly.state.band).toBe(4);
  });

  it("prefers the loop theme when the intent names a loop", () => {
    const loop = LOOPS[0];
    const g = genomeFromContext({ intent: `I notice ${loop.name} again`, minutes: 15 });
    expect(g.theme.kind).toBe("loop");
    expect(g.theme.id).toBe(loop.id);
  });

  it("builds a persona genome from personaIntent with the Twin's levels", () => {
    const ctx = {
      gate: "morning",
      energy: "medium",
      minutes: 10,
      band: 5,
      observationLevel: 4,
      selfInquiryLevel: 3,
      date: "2026-12-19",
    };
    const expectIntent = personaIntent("software_engineer", {
      gate: "morning",
      energy: "medium",
      minutes: 10,
      date: "2026-12-19",
    });
    const g = genomeFromPersona("software_engineer", ctx);
    expect(g.state.domain).toBe(expectIntent.domain);
    expect(g.theme).toEqual({ kind: "loop", id: expectIntent.loop.id, label: expectIntent.loop.name });
    expect(g.state.band).toBe(5);
    expect(g.state.observationLevel).toBe(4);
    expect(g.state.selfInquiryLevel).toBe(3);
    expect(validateGenome(g).ok).toBe(true);
    expect(genomeFromPersona("software_engineer", ctx).id).toBe(g.id);
  });

  it("unknown persona ids still produce a valid genome", () => {
    const g = genomeFromPersona("not_a_real_persona", { minutes: 10 });
    expect(g.version).toBe(1);
    expect(validateGenome(g).ok).toBe(true);
  });
});

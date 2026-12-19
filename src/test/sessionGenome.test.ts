import { describe, expect, it } from "vitest";

import {
  buildGenome,
  composeGenome,
  frameworkForGenome,
  genomeToSessionInput,
  shapeFor,
  themeIntent,
  validateGenome,
  type GenomeState,
  type GenomeTheme,
} from "@/lib/session/genome/genome";
import {
  GENOME_AXES,
  GENOME_THEMES,
  describeGenome,
  genomeAtIndex,
  genomeSpaceSize,
  sampleGenomes,
} from "@/lib/session/genome/library";
import { personaIntent } from "@/lib/persona/engine";
import { MODE_CAP } from "@/lib/session-shell/frameworks";

/**
 * Phase 4 + 8 — the Session Genome and the 950M-genome space.
 * A genome = state + theme + shape; composeGenome expands it through the
 * existing composer; genomeAtIndex decodes the space deterministically.
 */

const state: GenomeState = {
  band: 4,
  observationLevel: 3,
  selfInquiryLevel: 2,
  domain: "work",
  gate: "evening",
  energy: "low",
  minutes: 10,
};

describe("session genome", () => {
  it("builds a deterministic genome with id, seed, arc chain and steps", () => {
    const theme: GenomeTheme = { kind: "universe", id: "observation", label: "Observation" };
    const a = buildGenome({ state, theme });
    const b = buildGenome({ state, theme });
    expect(a).toEqual(b);
    expect(a.id.startsWith("g_")).toBe(true);
    expect(a.seed).toContain("work");
    expect(a.arcChain.length).toBeGreaterThan(0);
    expect(a.steps).toBeGreaterThanOrEqual(MODE_CAP[a.mode].min);
    expect(a.steps).toBeLessThanOrEqual(MODE_CAP[a.mode].max);
  });

  it("shapes by time: short → single/sequence, long → open", () => {
    expect(shapeFor(5).mode).toBe("single");
    expect(shapeFor(10).mode).toBe("sequence");
    expect(shapeFor(45).mode).toBe("open");
  });

  it("reads the loop theme as the loop's own language", () => {
    const theme: GenomeTheme = { kind: "loop", id: "VAL001", label: "People-Pleasing" };
    expect(themeIntent(theme, state)).toContain("People-Pleasing");
  });

  it("maps a genome onto the composer's SessionInput", () => {
    const genome = buildGenome({
      state,
      theme: { kind: "universe", id: "observation", label: "Observation" },
    });
    const input = genomeToSessionInput(genome);
    expect(input.minutes).toBe(10);
    expect(input.mode).toBe(genome.mode);
    expect(input.steps).toBe(genome.steps);
    expect(input.universe).toBe("observation");
    expect(input.seed).toBe(genome.seed);
    expect(input.energy).toBe("low");
    const framework = frameworkForGenome(genome);
    if (framework) expect(framework.mode).toBe(genome.mode);
  });

  it("expands into a valid draft through the existing composer", () => {
    const genome = buildGenome({
      state: { ...state, minutes: 15, gate: "any", energy: "medium" },
      theme: { kind: "loop", id: "VAL001", label: "People-Pleasing" },
      mode: "sequence",
    });
    const draft = composeGenome(genome);
    expect(draft.steps.length).toBeGreaterThanOrEqual(2);
    const checked = validateGenome(genome);
    expect(checked.ok, JSON.stringify(checked.issues.slice(0, 4))).toBe(true);
  });

  it("a software engineer persona → genome → sitting (the persona example)", () => {
    const intent = personaIntent("software_engineer", { date: "2026-12-19", gate: "evening", energy: "low", minutes: 8 });
    const genome = buildGenome({
      state: {
        band: 4,
        observationLevel: intent.observationLevel,
        selfInquiryLevel: intent.selfInquiryLevel,
        domain: "work",
        gate: "evening",
        energy: "low",
        minutes: intent.minutes,
      },
      theme: { kind: "loop", id: intent.loop.id, label: intent.loop.name },
    });
    const draft = composeGenome(genome);
    expect(draft.steps.length).toBeGreaterThanOrEqual(1);
    expect(draft.steps.some((s) => s.widgetId.length > 0)).toBe(true);
    expect(genome.intent).toContain(intent.loop.name);
  });
});

describe("the genome world (Phase 8)", () => {
  it("its axes multiply past a hundred million genomes", () => {
    expect(genomeSpaceSize()).toBeGreaterThan(100_000_000);
    expect(GENOME_AXES.bands).toBe(11);
    expect(GENOME_AXES.observationLevels).toBe(7);
    expect(GENOME_AXES.themes).toBeGreaterThanOrEqual(650 + 25 + 24 + 118);
    expect(GENOME_THEMES.length).toBe(GENOME_AXES.themes);
  });

  it("index → genome is deterministic and wraps around the space", () => {
    const space = genomeSpaceSize();
    const a = genomeAtIndex(0);
    const b = genomeAtIndex(space);
    expect(a).toEqual(b);
    expect(genomeAtIndex(123456).id).not.toBe(genomeAtIndex(123457).id);
    expect(describeGenome(a).length).toBeGreaterThan(10);
  });

  it("every sampled genome is structurally legal", () => {
    const samples = sampleGenomes(40, "qa");
    for (const genome of samples) {
      expect(genome.state.band).toBeGreaterThanOrEqual(0);
      expect(genome.state.band).toBeLessThanOrEqual(10);
      expect(genome.state.observationLevel).toBeGreaterThanOrEqual(1);
      expect(genome.state.observationLevel).toBeLessThanOrEqual(7);
      expect(genome.steps).toBeGreaterThanOrEqual(MODE_CAP[genome.mode].min);
      expect(genome.steps).toBeLessThanOrEqual(MODE_CAP[genome.mode].max);
      expect(["loop", "universe", "pathLevel", "day"]).toContain(genome.theme.kind);
    }
  });

  it("sampleGenomes is deterministic for the same seed and varies across seeds", () => {
    const a = sampleGenomes(3, "alpha");
    const b = sampleGenomes(3, "alpha");
    const c = sampleGenomes(3, "beta");
    expect(a).toEqual(b);
    expect(a.map((g) => g.id).join(",")).not.toBe(c.map((g) => g.id).join(","));
  });
});

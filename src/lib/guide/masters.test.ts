import { describe, expect, it } from "vitest";
import {
  buildMasterDirective,
  buildPracticeBridge,
  masterChatContext,
  selectMasterLens,
  type GuideProgramContext,
} from "@/lib/guide";
import { getModality } from "@/lib/guide";
import { legacyModeForModality } from "@/lib/guide/modes";

const program: GuideProgramContext = {
  guruId: "krishna",
  title: "18 Days of the Gita",
  day: 4,
  totalDays: 18,
};

describe("master lens", () => {
  it("always honours an explicit choice", () => {
    const lens = selectMasterLens({ family: "observation", preferredMasterId: "rumi" });
    expect(lens?.id).toBe("rumi");
    expect(lens?.source).toBe("chosen");
    expect(lens?.reason).toContain("You chose");
  });

  it("routes crisis to the gentlest voice", () => {
    const lens = selectMasterLens({ family: "shadow", crisis: true, preferredMasterId: "ramana" });
    expect(lens?.id).toBe("anandamayi");
    expect(lens?.source).toBe("family");
  });

  it("falls back to the family's natural voice", () => {
    const lens = selectMasterLens({ family: "self_inquiry" });
    expect(lens?.id).toBe("ramana");
  });

  it("lets the user's own words find the resonance", () => {
    const lens = selectMasterLens({
      family: "self_inquiry",
      text: "I keep seeking validation from other people and it exhausts me",
    });
    expect(lens?.id).toBe("nisargadatta");
    expect(lens?.source).toBe("resonance");
  });

  it("keeps an active program as gentle continuity", () => {
    const lens = selectMasterLens({ family: "wisdom", yoga: "karma", program });
    expect(lens?.id).toBe("krishna");
    expect(lens?.source).toBe("program");
  });

  it("builds a practice from the holding master's own stream", () => {
    const lens = selectMasterLens({ family: "observation", preferredMasterId: "buddha" });
    const practice = buildPracticeBridge(lens, "observation");
    expect(practice?.masterId).toBe("buddha");
    expect(practice?.name.length).toBeGreaterThan(0);
    expect(practice?.steps.length).toBeGreaterThan(0);
  });

  it("never claims the model is the historical person", () => {
    const lens = selectMasterLens({ family: "wisdom", preferredMasterId: "krishna" });
    const directive = buildMasterDirective(lens, "wisdom", program);
    expect(directive).toContain("never as a claim to be them");
    expect(directive).toContain("day 4 of 18");
    expect(masterChatContext(lens)?.name).toBe("Krishna");
  });
});

describe("yoga-path direction", () => {
  it("gives each family a coherent yoga suggestion", () => {
    expect(getModality("obs_thought")?.yoga).toContain("raja");
    expect(getModality("inq_neti_neti")?.yoga).toContain("jnana");
    expect(getModality("wis_gita_action")?.yoga).toContain("karma");
  });

  it("maps explorations onto existing guide modes instead of duplicating chat", () => {
    expect(legacyModeForModality(getModality("inq_neti_neti")!)).toBe("self_inquiry");
    expect(legacyModeForModality(getModality("obs_thought")!)).toBe("observation");
    expect(legacyModeForModality(getModality("wis_gita_action")!)).toBe("philosophy");
  });
});

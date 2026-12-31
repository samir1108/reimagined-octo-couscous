import { describe, it, expect } from "vitest";
import {
  buildStepModeDirective,
  guideModeForStepKind,
  resolveGuideMode,
} from "@/lib/guide/sessionModes";

import { GUIDE_MODES, GUIDE_MODE_FAMILIES } from "@/lib/guideModes";
import {
  GUIDE_MODE_FRAMEWORKS,
  MODE_SIGNATURES,
  toAIFramework,
} from "@/lib/guideModeFrameworks";

describe("guide mode completeness", () => {
  it("every guide mode has a framework", () => {
    const missing = GUIDE_MODES.filter((m) => !GUIDE_MODE_FRAMEWORKS[m.id]).map((m) => m.id);
    expect(missing).toEqual([]);
  });

  it("every guide mode carries a signature behaviour", () => {
    const missing = GUIDE_MODES.filter((m) => !MODE_SIGNATURES[m.id]).map((m) => m.id);
    expect(missing).toEqual([]);
  });

  it("mode families cover every mode exactly once", () => {
    const all = GUIDE_MODE_FAMILIES.flatMap((f) => f.modes);
    expect(new Set(all).size).toBe(all.length);
    const missing = GUIDE_MODES.filter((m) => !all.includes(m.id)).map((m) => m.id);
    expect(missing).toEqual([]);
  });

  it("council mode is complete (mode, framework, signature, family)", () => {
    expect(GUIDE_MODES.some((m) => m.id === "council")).toBe(true);
    expect(GUIDE_MODE_FRAMEWORKS.council).toBeTruthy();
    expect(MODE_SIGNATURES.council).toMatch(/\[GUEST:masterId\]/i);
    expect(GUIDE_MODE_FAMILIES.some((f) => f.modes.includes("council"))).toBe(true);
  });

  it("signature modes exist and are strong", () => {
    expect(GUIDE_MODE_FRAMEWORKS.story).toBeTruthy();
    expect(GUIDE_MODES.some((m) => m.id === "story")).toBe(true);
    expect(MODE_SIGNATURES.story).toMatch(/every single reply MUST be a story/i);
    expect(MODE_SIGNATURES.observation).toMatch(/bare mirror/i);
    expect(MODE_SIGNATURES.self_inquiry).toMatch(/Who am I/i);
    expect(toAIFramework(GUIDE_MODE_FRAMEWORKS.story)).toContain("MODE SIGNATURE");
  });
});

describe("session → guide mode bridge", () => {
  it("maps session step kinds to the matching guide mode", () => {
    expect(guideModeForStepKind("wisdom-read")).toBe("philosophy");
    expect(guideModeForStepKind("witness")).toBe("observation");
    expect(guideModeForStepKind("body_scan")).toBe("somatic");
    expect(guideModeForStepKind("breathwork")).toBe("breathwork");
    expect(guideModeForStepKind("gratitude")).toBe("gratitude");
    expect(guideModeForStepKind("reflection")).toBe("evening_reflection");
    expect(guideModeForStepKind("journal")).toBe("evening_reflection");
    expect(guideModeForStepKind("unknown-kind")).toBe("open");
    expect(guideModeForStepKind(null)).toBe("open");
  });

  it("resolves friendly mode aliases to real guide modes", () => {
    expect(resolveGuideMode("wisdom")).toBe("philosophy");
    expect(resolveGuideMode("observation")).toBe("observation");
    expect(resolveGuideMode("witness")).toBe("observation");
    expect(resolveGuideMode("body_scan")).toBe("somatic");
    expect(resolveGuideMode("bogus-mode")).toBeNull();
    expect(resolveGuideMode(null)).toBeNull();
  });

  it("builds a big, mode-specific directive for the model", () => {
    const observation = buildStepModeDirective({
      stepKind: "witness",
      stepTitle: "Watching the breath",
      stepPrompt: "Notice the breath without changing it.",
    });
    expect(observation).toContain("SESSION STEP MODE");
    expect(observation).toContain("OBSERVATION");
    expect(observation).toContain("MODE DISCIPLINE");
    expect(observation).toContain("FRAMEWORK");
    expect(observation).toContain("Watching the breath");
    expect(observation).toContain("Notice the breath without changing it.");

    const wisdom = buildStepModeDirective({ stepKind: "wisdom-read" });
    expect(wisdom).toContain("PHILOSOPHY");
    expect(wisdom).toContain("WISDOM & CONTEMPLATION");
    expect(wisdom).toContain("FRAMEWORK");
  });
});

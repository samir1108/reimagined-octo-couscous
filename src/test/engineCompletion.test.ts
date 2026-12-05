import { describe, expect, it } from "vitest";

import {
  ALL_ENGINES,
  ENGINE_COMPLETION,
  SEALABLE_ENGINES,
  completionRequirement,
  hasOwnCompletion,
  isSealable,
  minSealSeconds,
  qualityFromProgress,
} from "@/lib/session-shell/widgets/completion";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import type { WidgetEngine } from "@/lib/session-shell/widgets/types";

describe("engine completion inventory", () => {
  it("declares every engine in the type union", () => {
    // 21 engines in WidgetEngine, 21 keys here. A new engine that ships without
    // a completion mode fails this test rather than silently running ungated.
    expect(ALL_ENGINES).toHaveLength(21);
    expect(new Set(ALL_ENGINES).size).toBe(21);
  });

  it("covers every engine the catalog actually uses", () => {
    const used = new Set(STEP_WIDGETS.map((widget) => widget.engine));
    for (const engine of used) {
      expect(ENGINE_COMPLETION[engine as WidgetEngine], `no completion for ${engine}`).toBeDefined();
    }
  });

  it("keeps exactly the engines the shell used to seal", () => {
    // No behaviour change: this is the set that used to be inline in the
    // component body, now made explicit.
    expect([...SEALABLE_ENGINES].sort()).toEqual(
      ["body_map", "checklist", "emotion", "inquiry", "intention", "jap", "rating", "reflection"],
    );
  });

  it("partitions the three modes with nothing left over", () => {
    for (const engine of ALL_ENGINES) {
      const mode = ENGINE_COMPLETION[engine].mode;
      expect(["clock", "gated", "own"], engine).toContain(mode);
    }
  });

  it("gives every engine a requirement the reader can act on", () => {
    for (const engine of ALL_ENGINES) {
      const requirement = completionRequirement(engine);
      expect(requirement.length, engine).toBeGreaterThan(8);
      expect(requirement, engine).not.toMatch(/!|streak|level up|beat your|perfect score|failed/i);
    }
  });

  it("never asks a gated engine to seal instantly", () => {
    for (const engine of SEALABLE_ENGINES) {
      expect(minSealSeconds(engine), engine).toBeGreaterThan(0);
    }
  });

  it("leaves clock engines with no seal floor", () => {
    for (const engine of ALL_ENGINES.filter((candidate) => ENGINE_COMPLETION[candidate].mode === "clock")) {
      expect(minSealSeconds(engine), engine).toBe(0);
    }
  });

  it("agrees with itself about which engines are sealable", () => {
    for (const engine of ALL_ENGINES) {
      expect(isSealable(engine), engine).toBe(ENGINE_COMPLETION[engine].mode === "gated");
      expect(hasOwnCompletion(engine), engine).toBe(ENGINE_COMPLETION[engine].mode === "own");
    }
  });
});

describe("qualityFromProgress", () => {
  it("scales progress into a score", () => {
    expect(qualityFromProgress(100, 100)).toBe(1);
    expect(qualityFromProgress(50, 100)).toBe(0.5);
    expect(qualityFromProgress(2, 3)).toBe(0.67);
  });

  it("returns nothing for a step nobody engaged with", () => {
    // A step sealed instantly must not record a score that looks like a
    // completed practice.
    expect(qualityFromProgress(0, 100)).toBeUndefined();
    expect(qualityFromProgress(2, 100)).toBeUndefined();
  });

  it("clamps outside 0..1 and survives bad input", () => {
    expect(qualityFromProgress(200, 100)).toBe(1);
    expect(qualityFromProgress(-5, 100)).toBeUndefined();
    expect(qualityFromProgress(50, 0)).toBeUndefined();
    expect(qualityFromProgress(50, Number.NaN)).toBeUndefined();
  });
});
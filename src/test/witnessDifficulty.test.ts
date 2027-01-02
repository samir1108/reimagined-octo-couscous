import { describe, expect, it } from "vitest";
import {
  createAdaptiveState,
  effectiveTier,
  profileFor,
  recordOutcome,
} from "@/games/witness/engine/difficulty";

describe("THE WITNESS — adaptive difficulty (W-14)", () => {
  it("steps up only after two strong outcomes in a row", () => {
    let s = createAdaptiveState();
    s = recordOutcome(s, { accuracy: 90, completed: true, hintsUsed: 0 });
    expect(s.tier).toBe("intro");
    s = recordOutcome(s, { accuracy: 92, completed: true, hintsUsed: 0 });
    expect(s.tier).toBe("skill");

    s = recordOutcome(s, { accuracy: 95, completed: true, hintsUsed: 0 });
    s = recordOutcome(s, { accuracy: 96, completed: true, hintsUsed: 0 });
    expect(s.tier).toBe("mastery");

    s = recordOutcome(s, { accuracy: 99, completed: true, hintsUsed: 0 });
    s = recordOutcome(s, { accuracy: 99, completed: true, hintsUsed: 0 });
    expect(s.tier).toBe("mastery");
  });

  it("eases off after a struggle, but never below intro", () => {
    let s = createAdaptiveState({ tier: "mastery" });
    s = recordOutcome(s, { accuracy: 40, completed: false, hintsUsed: 0 });
    expect(s.tier).toBe("skill");
    s = recordOutcome(s, { accuracy: 30, completed: false, hintsUsed: 3 });
    expect(s.tier).toBe("intro");
    s = recordOutcome(s, { accuracy: 20, completed: false, hintsUsed: 3 });
    expect(s.tier).toBe("intro");
  });

  it("a manual override always wins and a disabled engine never moves", () => {
    let manual = createAdaptiveState({ manual: "intro", tier: "mastery" });
    expect(effectiveTier(manual)).toBe("intro");
    manual = recordOutcome(manual, { accuracy: 100, completed: true, hintsUsed: 0 });
    manual = recordOutcome(manual, { accuracy: 100, completed: true, hintsUsed: 0 });
    expect(effectiveTier(manual)).toBe("intro");

    let off = createAdaptiveState({ enabled: false });
    off = recordOutcome(off, { accuracy: 100, completed: true, hintsUsed: 0 });
    off = recordOutcome(off, { accuracy: 100, completed: true, hintsUsed: 0 });
    expect(off.tier).toBe("intro");
  });

  it("profiles scale with tier and hints lower pressure", () => {
    const intro = profileFor(createAdaptiveState());
    const mastery = profileFor(createAdaptiveState({ tier: "mastery" }));
    expect(mastery.objectCount).toBeGreaterThan(intro.objectCount);
    expect(mastery.speed).toBeGreaterThan(intro.speed);

    const withHints = profileFor(createAdaptiveState({ tier: "skill" }), 3);
    expect(withHints.speed).toBeLessThan(profileFor(createAdaptiveState({ tier: "skill" })).speed);
    expect(withHints.objectCount).toBeLessThanOrEqual(profileFor(createAdaptiveState({ tier: "skill" })).objectCount);
  });
});

import { describe, expect, it } from "vitest";

import { buildStartingMirror, type StartingMirrorInput } from "@/lib/onboarding/startingMirror";
import {
  loadOnboardingEngineProfile,
  onboardingEngineProfileFromMirror,
  readStoredStartingMirror,
} from "@/lib/onboarding/engineProfile";
import { domainsForLifeDomain } from "@/lib/session/universe/lifeDomains";

/** The Starting Mirror profile must reach the engines (decider/retrieval). */

const input: StartingMirrorInput = {
  answers: {
    active_loops: ["loop_not_enough"],
    band_tempo: "moderate",
    archetype_belief: "seeker",
    path_affinity: "jnana",
    re_think: "identity",
    belief_state: "i_have_some_choice",
    brain_centre: "head",
    practice_history: "tried_on_off",
    life_domains: ["work", "health"],
    domain_score_work: 4,
    domain_score_health: 2,
    values: ["Truth", "Courage"],
    intention_30d: "Stay steady at work without losing the body.",
    why_now: ["Clarity"],
    preferred_mode: "journal",
    daily_minutes: 10,
    tone: "direct",
    energy_peak: "morning",
    state_energy: 2,
    state_stress: 4,
    state_sleep: 3,
    state_mood: 2,
    state_sleep_hours: "<5",
    belief_not_enough: 4,
    obs_taps: 6,
    obs_drift: "2-3",
    obs_sensation: "clear",
    obs_thought: "planning",
    obs_emotion: "calm",
    archetype_shadow_pick: "rebel",
    dosha_body: "vata",
    dosha_mind: "vata",
    dosha_sleep: "pitta",
    dosha_digestion: "vata",
    dosha_weather: "kapha",
    dosha_speech: "vata",
  },
  analysis: {
    band: 3.2,
    bandLabel: "Seeker",
    brain: "head",
    brainScores: { head: 1, heart: 0, gut: 0 },
    loops: ["VAL001"],
    loopRoot: "VAL",
    loopRootLabel: "Worth & validation",
    pathAffinity: { jnana: 4, karma: 1, bhakti: 0, dhyana: 2, kriya: 0, tantra: 0 },
    suggestedSecondary: ["jnana", "dhyana", "karma"],
    reThinkTheme: "Who I think I am",
    archetypePrimary: "seeker",
    archetypeShadow: "hermit",
  },
  conditioning: { avgBand: 3.2, headline: "You oscillate. Most of us do." },
};

describe("onboarding profile → engines", () => {
  it("maps the mirror into an engine profile", () => {
    const mirror = buildStartingMirror(input);
    expect(mirror.dosha).not.toBeNull();
    expect(mirror.dosha?.dominant).toBe("vata");
    expect(mirror.preferences.energyPeak).toBe("morning");

    const profile = onboardingEngineProfileFromMirror(mirror, "u1");
    expect(profile.userId).toBe("u1");
    expect(profile.lifeDomain).toBe("work"); // highest rated active domain
    expect(profile.yogaPath).toBe("jnana");
    expect(profile.mode).toBe("journal");
    expect(profile.minutes).toBe(10);
    expect(profile.level).toBeGreaterThan(0);
    expect(profile.energy).toBe("low"); // psych band < 3
    expect(profile.tone).toBe("direct");
    expect(profile.energyPeak).toBe("morning");
    expect(profile.dosha).toBe("vata");
    expect(profile.archetype).toBe("seeker");
    expect(profile.values).toEqual(["Truth", "Courage"]);

    // Preferred domains: life domain's domains first, plus loop domain (worth → identity).
    expect(profile.preferDomains.length).toBeGreaterThan(0);
    const workDomains = domainsForLifeDomain("work");
    expect(workDomains).toContain(profile.preferDomains[0]);
    expect(profile.preferDomains).toContain("identity");
    expect(profile.loopDomains).toContain("identity");

    // Intent hint carries the reader's own words.
    expect(profile.intentHint).toContain("Stay steady at work");
    expect(profile.intentHint).toContain("Truth");
    expect(profile.intentHint).toContain("Clarity");
  });

  it("returns null safely when no stored mirror exists", () => {
    // Node test env has no localStorage (or empty) — never throws.
    expect(readStoredStartingMirror("missing-user")).toBeNull();
    expect(loadOnboardingEngineProfile("missing-user")).toBeNull();
    expect(loadOnboardingEngineProfile(null)).toBeNull();
  });
});

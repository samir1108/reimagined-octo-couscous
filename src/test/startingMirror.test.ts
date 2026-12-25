import { describe, expect, it } from "vitest";

import { buildStartingMirror, mirrorEvidenceLabel, type StartingMirrorInput } from "@/lib/onboarding/startingMirror";
import { CORE_LOOP_LABELS, H12_CAPACITIES } from "@/lib/framework";

const input: StartingMirrorInput = {
  answers: {
    active_loops: ["loop_not_enough", "loop_people_pleasing"],
    band_tempo: "moderate",
    archetype_belief: "seeker",
    path_affinity: "jnana",
    re_think: "identity",
    belief_state: "i_have_some_choice",
    brain_centre: "head",
    practice_history: "tried_on_off",
  },
  analysis: {
    band: 3.2,
    bandLabel: "Seeker",
    brain: "head",
    brainScores: { head: 1, heart: 0, gut: 0 },
    loops: ["VAL001", "SOC001"],
    loopRoot: "VAL",
    loopRootLabel: "Worth & validation",
    pathAffinity: { jnana: 4, karma: 1, bhakti: 0, dhyana: 2, kriya: 0, tantra: 0 },
    suggestedSecondary: ["jnana", "dhyana", "karma"],
    reThinkTheme: "Who I think I am",
    archetypePrimary: "seeker",
    archetypeShadow: "hermit",
  },
  conditioning: { avgBand: 3.2, headline: "You oscillate. Most of us do." },
  rhythm: { wake_time: "06:30", sleep_time: "22:30" },
};

describe("Starting Mirror engine", () => {
  it("builds a complete, honest starting profile", () => {
    const profile = buildStartingMirror(input);
    expect(profile.generatedAt).toBeTruthy();

    // V-Level (inferred) from the band
    expect(profile.vLevel.evidence).toBe("inferred");
    expect(profile.vLevel.label).toMatch(/^V\d+$/);
    expect(profile.vLevel.level).toBeGreaterThanOrEqual(1);
    expect(profile.vLevel.level).toBeLessThanOrEqual(21);
    expect(profile.vLevel.strengths).toHaveLength(2);
    expect(profile.vLevel.growthEdge.length).toBeGreaterThan(2);
    expect(profile.vLevel.nextStep.length).toBeGreaterThan(10);
    expect(mirrorEvidenceLabel(profile.vLevel.evidence)).toContain("Inferred");

    // H-12 capacities (self-report)
    expect(profile.capacities.evidence).toBe("self_report");
    expect(profile.capacities.items).toHaveLength(12);
    expect(profile.capacities.items.map((c) => c.id)).toEqual(H12_CAPACITIES.map((c) => c.id));
    for (const cap of profile.capacities.items) {
      expect(cap.score).toBeGreaterThanOrEqual(2);
      expect(cap.score).toBeLessThanOrEqual(9);
      expect(cap.stageLabel.length).toBeGreaterThan(3);
    }
    expect(profile.capacities.topStrengths).toHaveLength(3);
    expect(profile.capacities.growthEdges).toHaveLength(2);

    // Psych band
    expect(profile.psychBand.evidence).toBe("self_report");
    expect(profile.psychBand.label.length).toBeGreaterThan(1);
    expect(profile.psychBand.energyLine.length).toBeGreaterThan(10);

    // Engines sum to 100 and match the dominant brain
    expect(profile.engines.gut + profile.engines.heart + profile.engines.head).toBe(100);
    expect(profile.engines.dominant).toBe("head");
    expect(profile.engines.balancingPractice.length).toBeGreaterThan(10);
    expect(profile.engines.witnessCue.length).toBeGreaterThan(10);

    // Archetype + path affinity (4 paths, sum 100)
    expect(profile.archetype.primary.name).toBe("The Seeker");
    expect(profile.archetype.primary.gift.length).toBeGreaterThan(5);
    expect(profile.archetype.primary.shadow.length).toBeGreaterThan(5);
    expect(profile.archetype.shadow.name).toBe("The Hermit");
    expect(profile.archetype.pathAffinity).toHaveLength(4);
    expect(profile.archetype.pathAffinity.reduce((s, p) => s + p.weight, 0)).toBe(100);
    expect(profile.archetype.pathAffinity[0].path).toBe("jnana");

    // Loops + beliefs
    expect(profile.loops.core.map((l) => l.id)).toContain("worth");
    expect(profile.loops.core.find((l) => l.id === "worth")?.belief).toBe("I am not enough as I am.");
    expect(profile.beliefs.limiting.length).toBeGreaterThan(0);
    expect(profile.beliefs.strength).toBe("I have some choice in how I respond.");
    expect(CORE_LOOP_LABELS.worth).toBe("Worth");

    // Observation (observed) + self-inquiry (inferred, no text yet)
    expect(profile.observation.evidence).toBe("observed");
    expect(profile.observation.score).toBeGreaterThanOrEqual(4);
    expect(profile.observation.score).toBeLessThanOrEqual(8);
    expect(profile.observation.bandLabel.length).toBeGreaterThan(3);
    expect(profile.selfInquiry.evidence).toBe("inferred");
    expect(profile.selfInquiry.stage).toBe("Questioner → Observer");
    expect(profile.selfInquiry.metaScore).toBeNull();
    expect(profile.selfInquiry.answer).toBeNull();

    // Life domains (9) + conditioning
    expect(profile.lifeDomains.domains).toHaveLength(9);
    expect(profile.lifeDomains.domains.filter((d) => d.active).length).toBeGreaterThan(0);
    expect(profile.conditioning?.headline).toContain("oscillate");

    // Recommended first sitting + map + honesty
    expect(profile.recommended.title.length).toBeGreaterThan(3);
    expect(profile.recommended.sessionId).toBeTruthy();
    expect(profile.recommended.yogaPath).toBe("jnana");
    expect(profile.startingMap).toContain("Archetype: The Seeker");
    expect(profile.startingMap).toContain("Self-inquiry:");
    expect(profile.honesty).toHaveLength(2);
    expect(profile.honesty.join(" ").toLowerCase()).toContain("not modelled yet");
  });

  it("uses the self-inquiry line when the reader writes one", () => {
    const profile = buildStartingMirror({
      ...input,
      selfInquiryText: "I noticed I am aware of the one who is thinking and I came back to the breath.",
    });
    expect(profile.selfInquiry.answer).toContain("noticed");
    expect(profile.selfInquiry.metaScore).not.toBeNull();
    expect(profile.selfInquiry.metaScore!).toBeGreaterThan(0);
    expect(profile.selfInquiry.stageLabel.length).toBeGreaterThan(3);
  });

  it("consumes the added onboarding measurements (state, life domains, beliefs, observation task, shadow pick)", () => {
    const rich = buildStartingMirror({
      ...input,
      answers: {
        ...input.answers,
        state_energy: 2,
        state_stress: 4,
        state_sleep: 3,
        state_mood: 2,
        state_sleep_hours: "<5",
        life_domains: ["work", "health"],
        domain_score_work: 4,
        domain_score_health: 2,
        values: ["Truth", "Courage"],
        intention_30d: "Stay steady at work without losing the body.",
        belief_not_enough: 4,
        belief_must_control: 3,
        belief_no_self: 2,
        belief_not_safe: 1,
        obs_taps: 6,
        obs_drift: "2-3",
        obs_sensation: "clear",
        obs_thought: "planning",
        obs_emotion: "calm",
        archetype_shadow_pick: "rebel",
      },
    });

    // Psych band uses today's state, not the Light Six average.
    expect(rich.psychBand.value).toBeCloseTo(2.63, 1);
    expect(rich.psychBand.energyLine).toContain("Gentle");

    // Life domains + values + intention
    expect(rich.lifeDomains.focus).toBe("Work");
    const active = rich.lifeDomains.domains.filter((d) => d.active);
    expect(active.map((d) => d.id).sort()).toEqual(["health", "work"]);
    expect(rich.lifeDomains.domains.find((d) => d.id === "work")?.score).toBe(4);
    expect(rich.lifeDomains.domains.find((d) => d.id === "health")?.score).toBe(2);
    expect(rich.preferences.values).toEqual(["Truth", "Courage"]);
    expect(rich.preferences.intention).toContain("Stay steady");

    // Beliefs come from the Likert statements (strong ones only), mapped to loops.
    expect(rich.beliefs.limiting).toHaveLength(2);
    expect(rich.beliefs.limiting[0]).toMatchObject({ belief: "I am not enough as I am.", loop: "Worth" });
    expect(rich.beliefs.limiting[1]).toMatchObject({ belief: "If I stop controlling, things fall apart.", loop: "Power" });

    // Observation comes from the 30s tap task.
    expect(rich.observation.score).toBeGreaterThan(7);
    expect(rich.observation.bandLabel).toBe("Deep");
    expect(rich.observation.caught).toContain("Tap task: 6");
    expect(rich.observation.strongest).toBe("Noticing thoughts as they arrive");

    // Shadow archetype uses the disliked pick.
    expect(rich.archetype.shadow.slug).toBe("rebel");
    expect(rich.archetype.shadow.name).toBe("The Rebel");
  });

  it("handles a minimal / new-reader profile without inventing loud patterns", () => {
    const minimal = buildStartingMirror({
      answers: { practice_history: "brand_new", belief_state: "life_happens_to_me", re_think: "belief", brain_centre: "heart" },
      analysis: {
        band: 0.5,
        bandLabel: "Sleeper",
        brain: "heart",
        brainScores: { head: 0, heart: 1, gut: 0 },
        loops: [],
        loopRoot: "",
        loopRootLabel: "",
        pathAffinity: {},
        suggestedSecondary: [],
        reThinkTheme: "A belief I've carried since childhood",
        archetypePrimary: "devotee",
        archetypeShadow: "warrior",
      },
    });
    expect(minimal.vLevel.band).toBe(0);
    expect(minimal.vLevel.label).toBe("0.2");
    expect(minimal.loops.core).toEqual([]);
    expect(minimal.beliefs.limiting).toEqual([]);
    expect(minimal.engines.heart).toBeGreaterThan(minimal.engines.head);
    expect(minimal.observation.score).toBeLessThan(5);
    expect(minimal.honesty[0]).toContain("not modelled yet");
    expect(minimal.archetype.pathAffinity).toHaveLength(4);
    expect(minimal.archetype.pathAffinity.reduce((s, p) => s + p.weight, 0)).toBe(100);
  });
});

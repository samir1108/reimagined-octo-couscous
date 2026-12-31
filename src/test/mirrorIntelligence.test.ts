import { describe, it, expect } from "vitest";
import { buildMirror } from "@/lib/mirror";
import { buildVLevel, V_BANDS, microLevelOf } from "@/lib/mirror/vlevel";
import { buildCapacities, extremes } from "@/lib/mirror/capacities";
import { buildLoopPatterns } from "@/lib/mirror/loops";
import { buildJourney } from "@/lib/mirror/timeline";

const NOW = new Date("2026-12-30T10:00:00.000Z");

function isoDaysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 86_400_000).toISOString();
}

describe("Human Intelligence Mirror — core calculations", () => {
  it("stays silent on empty data instead of inventing insights", () => {
    const model = buildMirror({ now: NOW });
    expect(model.changing).toHaveLength(0);
    expect(model.allInsights).toHaveLength(0);
    expect(model.patterns).toHaveLength(0);
    expect(model.capacities.every((c) => c.score === null)).toBe(true);
    expect(model.coverage.completeness).toBe(0);
    expect(model.headline).toMatch(/quiet/i);
  });

  it("is deterministic for the same input", () => {
    const input = {
      now: NOW,
      profile: { overall_band: 4, v_level_current: 4.4, dimension_bands: { thought: 6, emotion: 4, body: 3, awareness: 7 } },
      sessions: [{ id: "s1", session_date: isoDaysAgo(0) }, { id: "s2", session_date: isoDaysAgo(1) }],
      journals: [{ id: "j1", created_at: isoDaysAgo(0), title: "Morning" }],
    };
    const a = buildMirror(input);
    const b = buildMirror(input);
    expect(a.vlevel.value).toBe(b.vlevel.value);
    expect(a.changing.map((i) => i.id)).toEqual(b.changing.map((i) => i.id));
  });

  it("maps V-Level into the 11 bands and micro-levels", () => {
    expect(V_BANDS).toHaveLength(11);
    expect(microLevelOf(2.1)).toBe("entering");
    expect(microLevelOf(2.5)).toBe("deepening");
    expect(microLevelOf(2.8)).toBe("mastery");

    const reading = buildVLevel({
      profile: { overall_band: 3, v_level_current: 3.5 },
      plan: { band: 3, vLevel: 3.5 },
      sessions: [{ id: "s1", session_date: isoDaysAgo(0) }],
    });
    expect(reading.band).toBe(3);
    expect(reading.bandName).toBe(V_BANDS[3].name);
    expect(reading.nextOpportunity.length).toBeGreaterThan(10);
    expect(reading.confidence).toBeGreaterThanOrEqual(0);
    expect(reading.confidence).toBeLessThanOrEqual(1);
  });

  it("reads V-Level direction only when the move clears the noise", () => {
    const history = [
      { value: 3.0, band: 3, created_at: isoDaysAgo(40) },
      { value: 3.2, band: 3, created_at: isoDaysAgo(20) },
      { value: 3.4, band: 3, created_at: isoDaysAgo(1) },
    ];
    const rising = buildVLevel({ profile: { overall_band: 3 }, plan: { band: 3, vLevel: 3.4 }, history });
    expect(rising.change.direction).toBe("rising");
    expect(rising.change.meaningful).toBe(true);

    const flat = buildVLevel({
      profile: { overall_band: 3 },
      plan: { band: 3, vLevel: 3.01 },
      history: [
        { value: 3.0, band: 3, created_at: isoDaysAgo(3) },
        { value: 3.01, band: 3, created_at: isoDaysAgo(1) },
      ],
    });
    expect(flat.change.direction).toBe("flat");
    expect(flat.change.meaningful).toBe(false);
  });

  it("maps the 12 H-capacities onto existing constructs without inventing zeros", () => {
    const scores = {
      presence: 7, awareness: 5, stillness: 4, equanimity: 6, inquiry: 8,
      humility: 5, compassion: 9, generosity: 6, dedication: 7, courage: 5, patience: 3, wisdom: 8,
    };
    const caps = buildCapacities({ profile: { h_capacities: scores }, sessions: [{}, {}], journals: [{}] });
    expect(caps).toHaveLength(12);

    const presence = caps.find((c) => c.key === "presence")!;
    expect(presence.score).toBe(70);
    expect(presence.state).toBe("strong");

    // Embodiment has no h_capacity construct and no psyche value → unknown, not 0.
    const embodiment = caps.find((c) => c.key === "embodiment")!;
    expect(embodiment.score).toBeNull();
    expect(embodiment.state).toBe("unknown");

    const { top, weakest } = extremes(caps);
    expect(top?.score).toBe(90);
    expect((weakest?.score as number) < (top?.score as number)).toBe(true);

    const noCaps = buildCapacities({ profile: {} });
    expect(noCaps.every((c) => c.score === null && c.confidence === 0)).toBe(true);
  });

  it("builds a 9-stage loop chain and labels unobserved stages honestly", () => {
    const loops = buildLoopPatterns({
      loops: [{ id: "l1", loop_id: "VAL001", severity: "moderate", awareness_score: 0.4, last_activated_at: isoDaysAgo(2) }],
      samskaras: [{ id: "k1", connected_loop_ids: ["VAL001"] }],
    });
    expect(loops).toHaveLength(1);
    const p = loops[0];
    expect(p.stages).toHaveLength(9);
    expect(p.stages.map((s) => s.key)).toEqual([
      "trigger", "thought", "belief", "emotion", "body", "impulse", "action", "consequence", "reinforcement",
    ]);
    expect(p.stages.find((s) => s.key === "belief")!.certainty).toBe("unknown");
    expect(p.stages.some((s) => s.certainty === "inferred")).toBe(true);
    expect(p.recurrence).toBeGreaterThanOrEqual(2);
    expect(p.evidence.length).toBeGreaterThan(0);
  });

  it("links loops only by shared category or trigger — never by causation", () => {
    const loops = buildLoopPatterns({
      loops: [
        { id: "1", loop_id: "VAL001", severity: "moderate", awareness_score: 0.2 },
        { id: "2", loop_id: "VAL003", severity: "mild", awareness_score: 0.3 },
      ],
    });
    const relations = loops.flatMap((l) => l.relations);
    expect(relations.length).toBeGreaterThan(0);
    expect(relations[0].basis === "shared-category" || relations[0].basis === "shared-trigger").toBe(true);
    expect(relations[0].why.length).toBeGreaterThan(5);
  });

  it("emits at most three 'what's changing' insights, each with evidence and confidence", () => {
    const model = buildMirror({
      now: NOW,
      profile: {
        overall_band: 5,
        v_level_current: 5.2,
        integration_score: 4,
        life_domains: { relationship: 3, work: 6 },
        h_capacities: { presence: 7, awareness: 6, stillness: 5, equanimity: 4, inquiry: 8, humility: 5, compassion: 6, generosity: 6, dedication: 7, courage: 5, patience: 6, wisdom: 7 },
      },
      plan: { band: 5, vLevel: 5.2, suggestions: [] },
      sessions: [
        { id: "s1", session_date: isoDaysAgo(0), title: "Morning sit" },
        { id: "s2", session_date: isoDaysAgo(1) },
        { id: "s3", session_date: isoDaysAgo(2) },
        { id: "s4", session_date: isoDaysAgo(3) },
        { id: "s5", session_date: isoDaysAgo(9) },
      ],
      journals: [
        { id: "j1", created_at: isoDaysAgo(0), title: "Work pressure" },
        { id: "j2", created_at: isoDaysAgo(2), title: "A quiet evening" },
      ],
      tasks: [
        { id: "t1", status: "completed", task_date: isoDaysAgo(0), title: "Breath" },
        { id: "t2", status: "pending", task_date: isoDaysAgo(1), title: "Journal" },
        { id: "t3", status: "completed", task_date: isoDaysAgo(2), title: "Walk" },
      ],
      loops: [
        { id: "l1", loop_id: "VAL001", severity: "moderate", awareness_score: 0.4, last_activated_at: isoDaysAgo(2) },
      ],
    });

    expect(model.changing.length).toBeLessThanOrEqual(3);
    expect(model.changing.length).toBeGreaterThan(0);
    for (const ins of model.changing) {
      expect(ins.confidence).toBeGreaterThanOrEqual(0);
      expect(ins.confidence).toBeLessThanOrEqual(1);
      expect(["observed", "inferred", "unknown"]).toContain(ins.certainty);
      expect(ins.statement.length).toBeGreaterThan(5);
    }
    expect(model.changing.some((i) => i.kind === "repeating")).toBe(true);
    expect(model.coverage.observations).toBeGreaterThan(0);
    expect(model.journey[0].sessions).toBe(4);
    expect(model.journey[0].journals).toBe(2);
    expect(model.innerWorld.find((d) => d.key === "behaviour")?.score).not.toBeNull();
  });

  it("reads mind, values, shadow, somatic and chakra layers from existing records", () => {
    const model = buildMirror({
      now: NOW,
      profile: {
        overall_band: 3,
        chitta_vritti: "vikshipta",
        dimension_bands: { thought: 6, emotion: 4, body: 5, awareness: 7 },
        chakras: { root: 5, sacral: 4, solar: 6, heart: 7, throat: 5, third_eye: 8, crown: 6 },
      },
      psycheData: {
        cognitive_patterns: {
          dominant_cognitive_style: "analytical",
          flexibility_score: 0.7,
          rumination_ratio: 0.35,
          thinking_traps: ["overgeneralisation"],
        },
        inner_voices: {
          inner_critic: { strength: 7, common_messages: ["not enough"] },
          wise_self: { access_frequency: 4, messages: ["slow down"] },
        },
        values_profile: {
          detected_values: ["honesty"],
          stated_values: ["family"],
          alignment_score: 0.8,
          value_conflicts: ["freedom vs security"],
        },
        purpose: {
          clarity_score: 0.6,
          life_direction: "to teach",
          ikigai: { love: ["teaching"], good_at: ["explaining"], world_needs: [], paid_for: [] },
        },
        shadow: { disowned_parts: ["anger"], projection_patterns: [], integration_progress: 0.4 },
        defenses: { primary_defense: "intellectualization", active_defenses: ["humour"], defense_awareness: 0.5 },
        somatic_map: { body_awareness_score: 6, tension_areas: ["shoulders"], chronic_patterns: [] },
      },
    });

    expect(model.mind.chittaVritti?.name).toBe("Oscillating");
    expect(model.mind.flexibility).toBe(70);
    expect(model.mind.rumination).toBe(35);
    expect(model.mind.thinkingTraps).toContain("overgeneralisation");
    expect(model.mind.threeBrains).toEqual({ head: 60, heart: 40, gut: 50 });
    expect(model.mind.innerVoices.find((v) => v.key === "inner-critic")?.strength).toBe(7);

    expect(model.purpose.alignment).toBe(80);
    expect(model.purpose.clarity).toBe(60);
    expect(model.purpose.detectedValues).toContain("honesty");
    expect(model.purpose.ikigai.love).toContain("teaching");

    expect(model.shadow.primaryDefense).toBe("Intellectualisation");
    expect(model.shadow.integration).toBe(40);
    expect(model.shadow.defenseAwareness).toBe(50);
    expect(model.shadow.disownedParts).toContain("anger");

    expect(model.somatic.bodyAwareness).toBe(60);
    expect(model.somatic.tensionAreas).toContain("shoulders");

    expect(model.chakras).toHaveLength(7);
    const crown = model.chakras.find((c) => c.key === "crown")!;
    expect(crown.score).toBe(6);
  });

  it("keeps deeper psyche layers unknown when no data exists", () => {
    const model = buildMirror({ now: NOW, profile: { overall_band: 2 } });
    expect(model.mind.chittaVritti).toBeNull();
    expect(model.purpose.certainty).toBe("unknown");
    expect(model.shadow.certainty).toBe("unknown");
    expect(model.somatic.certainty).toBe("unknown");
    expect(model.chakras.every((c) => c.score === null)).toBe(true);
  });

  it("counts journey windows from real dates and reports change without verdicts", () => {
    const journey = buildJourney({
      now: NOW,
      sessions: [
        { session_date: isoDaysAgo(0) },
        { session_date: isoDaysAgo(2) },
        { session_date: isoDaysAgo(8) },
      ],
      journals: [{ created_at: isoDaysAgo(1) }],
      tasks: [],
    });
    const week = journey.find((j) => j.key === "week")!;
    expect(week.sessions).toBe(2);
    expect(week.journals).toBe(1);
    expect(week.activeDays).toBe(3);
    expect(week.deltaPct).not.toBeNull();
    expect(week.note.length).toBeGreaterThan(5);
    // A quiet stretch must not be called regression.
    expect(week.note).not.toMatch(/regress|fail/i);
  });
});

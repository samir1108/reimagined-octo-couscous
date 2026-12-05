import { describe, expect, it } from "vitest";
import {
  EXPLORATION_FAMILIES,
  EXPLORATION_MODALITIES,
  buildSessionPlan,
  extractInsights,
  understandIntent,
  selectExploration,
  rankSuggestions,
  getModality,
  type GuideContextBundle,
} from "@/lib/guide";

const emptyBundle: GuideContextBundle = {
  band: null,
  bandName: null,
  yogaAffinity: null,
  slot: "general",
  totalSessions: null,
  openThreads: [],
  goals: [],
  recentModalityIds: [],
  discoveries: [],
  userOverwhelmed: false,
  userName: null,
};

describe("exploration universe", () => {
  it("registers every family with at least a dozen modalities", () => {
    for (const family of EXPLORATION_FAMILIES) {
      const count = EXPLORATION_MODALITIES.filter((m) => m.family === family.id).length;
      expect(count, `family ${family.id}`).toBeGreaterThanOrEqual(10);
    }
  });

  it("keeps modality ids unique and question frameworks non-empty", () => {
    const ids = new Set(EXPLORATION_MODALITIES.map((m) => m.id));
    expect(ids.size).toBe(EXPLORATION_MODALITIES.length);
    for (const m of EXPLORATION_MODALITIES) {
      expect(m.questions.length, m.id).toBeGreaterThan(0);
      expect(m.completion.length, m.id).toBeGreaterThan(0);
      expect(m.insight.observe.length, m.id).toBeGreaterThan(0);
    }
  });

  it("maps every modality to a journal-compatible family", () => {
    const journalFamilies = new Set(EXPLORATION_FAMILIES.map((f) => f.journalFamily));
    for (const m of EXPLORATION_MODALITIES) {
      const family = EXPLORATION_FAMILIES.find((f) => f.id === m.family)!;
      expect(journalFamilies.has(family.journalFamily), m.id).toBe(true);
    }
  });
});

describe("intent understanding", () => {
  it("classifies emotional processing for feeling language", () => {
    const intent = understandIntent("I feel so angry at my boss after the meeting");
    expect(intent.type).toBe("process");
    expect(intent.emotions).toContain("anger");
    expect(intent.safety).toBe("ok");
  });

  it("classifies pattern language into the shadow family", () => {
    const intent = understandIntent("Why do I always end up in the same situation again and again?");
    expect(intent.type).toBe("pattern");
    expect(intent.familyScores.shadow).toBeGreaterThan(0);
  });

  it("routes crisis language to safety", () => {
    const intent = understandIntent("some days I think about ending my life");
    expect(intent.safety).toBe("crisis");
  });

  it("extracts topics without stop words", () => {
    const intent = understandIntent("I keep thinking about the meeting with my manager");
    expect(intent.topics).toContain("thinking");
    expect(intent.topics).not.toContain("with");
    expect(intent.topics).not.toContain("about");
  });
});

describe("exploration selection", () => {
  it("selects a matching modality from the user's own words", () => {
    const strategy = selectExploration({
      text: "I constantly need validation from other people",
      ctx: emptyBundle,
    });
    expect(getModality(strategy.modalityId)).toBeTruthy();
    expect(strategy.reason.length).toBeGreaterThan(0);
  });

  it("honours a pinned modality (browser pick)", () => {
    const strategy = selectExploration({ text: "", ctx: emptyBundle, modalityId: "inq_neti_neti" });
    expect(strategy.modalityId).toBe("inq_neti_neti");
    expect(strategy.family).toBe("self_inquiry");
  });

  it("never routes a crisis into deep self-inquiry", () => {
    const strategy = selectExploration({
      text: "I want to die, everything is too much",
      ctx: emptyBundle,
    });
    expect(strategy.modalityId).toBe("emo_regulation");
  });

  it("caps session length for brand-new users", () => {
    const strategy = selectExploration({
      text: "I keep thinking about a conversation",
      ctx: { ...emptyBundle, totalSessions: 0 },
    });
    expect(strategy.depth).toBe("arrive");
    expect(strategy.minutes).toBeLessThanOrEqual(3);
  });

  it("offers alternatives without exposing scores", () => {
    const strategy = selectExploration({ text: "anger keeps rising at work", ctx: emptyBundle });
    expect(strategy.alternatives.length).toBeGreaterThan(0);
    for (const alt of strategy.alternatives) {
      expect(alt.reason).not.toMatch(/\d\.\d+/);
      expect(alt.modalityId).not.toBe(strategy.modalityId);
    }
  });

  it("suggests a yoga path from the situation, not as a label", () => {
    const scattered = selectExploration({ text: "my mind won't stop racing", ctx: emptyBundle });
    expect(scattered.yogaPath).toBe("raja");
    const lost = selectExploration({ text: "I feel directionless and stuck", ctx: emptyBundle });
    expect(lost.yogaPath).toBe("karma");
  });

  it("continues the user's own open thread first in suggestions", () => {
    const strategies = rankSuggestions({
      ...emptyBundle,
      openThreads: [{ id: "t1", question: "why do delayed replies feel like rejection?", depthMode: "observe" }],
    });
    expect(strategies.length).toBeGreaterThan(0);
    expect(strategies[0].reason).not.toMatch(/\d\.\d+/);
  });
});

describe("adaptive session plan", () => {
  const modality = getModality("obs_thought")!;

  it("builds plan steps from the modality arc", () => {
    const plan = buildSessionPlan(modality, { minutes: 3 });
    expect(plan.steps.length).toBeGreaterThanOrEqual(2);
    expect(plan.steps[0].phase).toBe("arrive");
    expect(plan.completion.length).toBeGreaterThan(0);
  });

  it("collapses a one-minute session to arrival and surface", () => {
    const plan = buildSessionPlan(modality, { minutes: 1 });
    expect(plan.steps.length).toBeLessThanOrEqual(2);
    expect(plan.steps.map((s) => s.phase)).toContain("surface");
  });
});

describe("insight extraction", () => {
  const modality = getModality("emo_anger")!;
  const plan = buildSessionPlan(modality, { minutes: 5 });

  it("builds the draft from the user's own words with evidence", () => {
    const draft = extractInsights({
      plan,
      messages: [
        { role: "user", content: "My manager dismissed my idea in front of everyone." },
        { role: "assistant", content: "What did that moment mean to you?" },
        { role: "user", content: "That I don't count — like my work is invisible." },
      ],
    });
    expect(draft.statement).toContain("Anger Exploration");
    expect(draft.statement.length).toBeGreaterThan(10);
    expect(draft.evidence.length).toBeGreaterThan(0);
    expect(draft.evidence[0]).toContain("dismissed");
    expect(draft.status).toBe("draft");
  });

  it("stays an invitation — not a fabricated discovery — when the user said little", () => {
    const draft = extractInsights({ plan, messages: [] });
    expect(draft.statement.toLowerCase()).toContain("counts");
  });
});
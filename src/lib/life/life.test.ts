import { describe, expect, it } from "vitest";
import { recommendSession, LIFE_EXPLORE_SURFACES } from "@/lib/life/sessionBridge";
import { findResonances, memoryEntries, dreamEntries, revisitationCandidate } from "@/lib/life/memoryService";
import { normalizeLabel, LIFE_ANALYSTS, LIFE_CAPTURE_KINDS } from "@/lib/life/types";
import { sessionCandidates, unexploredEntries } from "@/lib/life/intelligenceService";
import type { LifeEntryRow } from "@/lib/life/captureService";
import type { LifeDiscoveryRow } from "@/lib/life/discoveryService";

function entry(overrides: Partial<LifeEntryRow> & { id: string; content: string; created_at: string }): LifeEntryRow {
  return {
    title: null,
    entry_kind: "text",
    analysis_status: "complete",
    mood: null,
    source_channel: "text",
    duration_ms: null,
    ...overrides,
  };
}

describe("LIFE session bridge", () => {
  it("routes emotional patterns to Emotional Observation", () => {
    const rec = recommendSession({ analyst: "emotion", text: "I felt angry at work" });
    expect(rec.methodId).toBe("observe_emotion");
    expect(rec.surface).toBe("explore");
    expect(rec.path).toContain("/app/journal/explore");
  });

  it("routes repeated thoughts to Thought Watching", () => {
    expect(recommendSession({ analyst: "thought", text: "I keep thinking I am behind" }).methodId).toBe("observe_thought");
  });

  it("routes self-identification to Neti Neti", () => {
    expect(recommendSession({ analyst: "identity", text: "I don't know who I am" }).methodId).toBe("i_am_not_this_thought");
  });

  it("routes fear patterns to Fear Inquiry, overriding the analyst default", () => {
    const rec = recommendSession({ analyst: "thought", text: "I am afraid of failing in front of everyone" });
    expect(rec.methodId).toBe("explore_fear");
    expect(rec.title).toBe("Fear Inquiry");
  });

  it("routes overwhelm to Breath Observation instead of a heavier session", () => {
    const rec = recommendSession({ analyst: "thought", text: "I am overwhelmed, there is too much" });
    expect(rec.methodId).toBe("observe_breath");
  });

  it("attaches the entry id so the session opens with real context", () => {
    const rec = recommendSession({ analyst: "emotion", text: "sad", entryId: "abc-123" });
    expect(rec.path).toContain("method=observe_emotion");
    expect(rec.path).toContain("entry=abc-123");
  });

  it("always gives every analyst a real path", () => {
    for (const analyst of LIFE_ANALYSTS) {
      const rec = recommendSession({ analyst: analyst.id, text: "" });
      expect(rec.path.length).toBeGreaterThan(0);
      expect(rec.reason.length).toBeGreaterThan(0);
    }
  });

  it("offers the named exploration surfaces", () => {
    const ids = LIFE_EXPLORE_SURFACES.map((s) => s.id);
    expect(ids).toContain("thought-observatory");
    expect(ids).toContain("emotion-atlas");
    expect(ids).toContain("memory-palace");
    expect(ids).toContain("ask-your-life");
    for (const surface of LIFE_EXPLORE_SURFACES) {
      expect(surface.path.startsWith("/")).toBe(true);
    }
  });
});

describe("LIFE memory resonances", () => {
  const older = entry({
    id: "older",
    title: "Work frustration",
    content: "I felt angry at work again today after the meeting with my colleague.",
    created_at: "2026-11-20T09:00:00Z",
  });
  const target = entry({
    id: "target",
    content: "Another angry feeling about work and the colleague situation.",
    created_at: "2026-12-01T09:00:00Z",
  });
  const unrelated = entry({
    id: "unrelated",
    content: "The garden is full of flowers and the weather is warm.",
    created_at: "2026-11-25T09:00:00Z",
  });

  it("finds a resonance between entries that share real words", () => {
    const resonances = findResonances(target, [unrelated, older], { minScore: 2 });
    expect(resonances.length).toBeGreaterThan(0);
    expect(resonances[0].entryId).toBe("older");
    expect(resonances[0].reason).toContain("angry");
  });

  it("never returns the entry itself", () => {
    const resonances = findResonances(target, [target, older], { minScore: 2 });
    expect(resonances.every((r) => r.entryId !== "target")).toBe(true);
  });

  it("scores between 0 and 1", () => {
    for (const resonance of findResonances(target, [older, unrelated], { minScore: 1 })) {
      expect(resonance.score).toBeGreaterThanOrEqual(0);
      expect(resonance.score).toBeLessThanOrEqual(1);
    }
  });

  it("filters memories and dreams without inventing them", () => {
    const memory = entry({ id: "m", content: "I remember my school days.", created_at: "2020-01-01T00:00:00Z", entry_kind: "memory" });
    const dream = entry({ id: "d", content: "I dreamed about running water.", created_at: "2020-01-02T00:00:00Z", entry_kind: "dream" });
    expect(memoryEntries([memory, dream, older]).map((e) => e.id)).toEqual(["m"]);
    expect(dreamEntries([memory, dream, older]).map((e) => e.id)).toEqual(["d"]);
  });

  it("only suggests revisiting entries that are actually old enough", () => {
    const stale = entry({ id: "old", content: "old memory", created_at: "2020-01-01T00:00:00Z", entry_kind: "memory" });
    const fresh = entry({ id: "new", content: "just written", created_at: new Date().toISOString() });
    expect(revisitationCandidate([fresh])?.id).toBeUndefined();
    expect(revisitationCandidate([fresh, stale])?.id).toBe("old");
  });
});

describe("LIFE types and filtering", () => {
  it("normalizes labels for the unique graph index", () => {
    expect(normalizeLabel("  Rumi--Shams!  ")).toBe("rumi shams");
    expect(normalizeLabel("")).toBe("");
  });

  it("exposes the twelve analysts and the capture kinds", () => {
    expect(LIFE_ANALYSTS).toHaveLength(12);
    expect(LIFE_ANALYSTS.map((a) => a.id)).toContain("shadow");
    expect(LIFE_CAPTURE_KINDS.map((k) => k.id)).toContain("dream");
    expect(LIFE_CAPTURE_KINDS.map((k) => k.id)).toContain("voice");
  });

  it("only surfaces entries that have not been understood yet", () => {
    const understood = entry({ id: "a", content: "x", created_at: "2026-12-01T00:00:00Z", analysis_status: "complete" });
    const pending = entry({ id: "b", content: "y", created_at: "2026-12-01T00:00:00Z", analysis_status: "pending" });
    expect(unexploredEntries([understood, pending]).map((e) => e.id)).toEqual(["b"]);
  });

  it("offers sessions for active, non-dismissed discoveries only", () => {
    const base = {
      title: "t", statement: "s", explanation: "", analyst: "emotion" as const,
      supporting_entry_ids: ["a", "b"], evidence: [], confidence: 0.6,
      status: "active" as const, user_state: "unreviewed" as const, user_context: null,
      domain: null, window_days: null, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z",
    };
    const active: LifeDiscoveryRow = { id: "1", ...base };
    const dismissed: LifeDiscoveryRow = { id: "2", ...base, user_state: "dismissed" };
    expect(sessionCandidates([active, dismissed]).map((c) => c.discovery.id)).toEqual(["1"]);
  });
});
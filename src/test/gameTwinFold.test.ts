import { describe, expect, it } from "vitest";

import { gameHumanSignal, type GameSessionPayload } from "@/games/shell/logGameSession";
import { toIntelligenceSignal } from "@/lib/intelligence/humanSignal";
import { ingestInput } from "@/lib/intelligence/ingest";
import { emptyTwin, updateTwin } from "@/lib/intelligence/twin";

/**
 * Games used to write only their own ledger (consciousness_signals). The Twin
 * — the model that shapes sittings — never learned from them. These tests pin
 * the new source: a finished game is behaviour evidence at honest confidence,
 * and it actually moves the practice beliefs.
 */

const at = "2026-12-13T09:00:00.000Z";
const payload = (overrides: Partial<GameSessionPayload> = {}): GameSessionPayload => ({
  gameId: "breath_count",
  durationMs: 240_000,
  outcome: "completed",
  signals: {},
  ...overrides,
});

describe("the game signal", () => {
  it("confidence follows the outcome, honestly", () => {
    expect(gameHumanSignal(payload({ outcome: "completed" }), "u1", at).confidence).toBe(0.7);
    expect(gameHumanSignal(payload({ outcome: "interrupted" }), "u1", at).confidence).toBe(0.3);
    expect(gameHumanSignal(payload({ outcome: "abandoned" }), "u1", at).confidence).toBe(0.15);
  });

  it("is behaviour evidence about practice, with the session as its evidence", () => {
    const human = gameHumanSignal(payload(), "u1", at);
    expect(human.evidenceType).toBe("behaviour");
    expect(human.dimension).toBe("practice");
    expect(human.source).toBe("game");
    expect(human.userId).toBe("u1");
    expect(human.evidence?.[0]).toContain("breath_count completed");
  });

  it("adapts to estimated provenance — observed, never reported", () => {
    const adapted = toIntelligenceSignal(gameHumanSignal(payload(), "u1", at));
    expect(adapted?.provenance).toBe("estimated");
    expect(adapted?.domain).toBe("practice");
  });
});

describe("a finished game teaches the Twin", () => {
  it("moves the practice beliefs the measurement matrix allows", () => {
    const human = gameHumanSignal(payload(), "u1", at);
    const { understood } = ingestInput({
      modality: "event",
      source: "behaviour",
      occurredAt: at,
      summary: "game breath_count completed",
      signals: [toIntelligenceSignal(human)!],
    });
    expect(understood).not.toBeNull();

    const { twin, moved } = updateTwin(emptyTwin("u1"), understood!, 0.2, at);
    expect(moved.map((m) => m.concept)).toContain("practice_level");
    expect(twin.beliefs.practice_level?.estimate.mean).toBeCloseTo(0.7, 10);
  });

  it("an abandoned game still registers — weakly, as it should", () => {
    const human = gameHumanSignal(payload({ outcome: "abandoned" }), "u1", at);
    const { understood } = ingestInput({
      modality: "event",
      source: "behaviour",
      occurredAt: at,
      summary: "game abandoned",
      signals: [toIntelligenceSignal(human)!],
    });
    const { twin } = updateTwin(emptyTwin("u1"), understood!, 0.2, at);
    expect(twin.beliefs.practice_level?.estimate.mean).toBeCloseTo(0.15, 10);
  });
});

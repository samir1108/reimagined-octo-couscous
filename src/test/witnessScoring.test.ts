import { describe, expect, it } from "vitest";
import { buildAttemptResult, scoreAttempt, starsForResult } from "@/games/witness/engine/scoring";

describe("THE WITNESS — scoring & completion (W-13)", () => {
  it("an incomplete attempt scores zero", () => {
    expect(scoreAttempt({ accuracy: 90, durationMs: 1000, hintsUsed: 0, misses: 2, completed: false }).total).toBe(0);
  });

  it("rewards accuracy, speed and calm, and penalises misses", () => {
    const perfect = scoreAttempt({ accuracy: 100, durationMs: 1000, targetDurationMs: 2000, hintsUsed: 0, misses: 0, completed: true });
    expect(perfect.base).toBe(1000);
    expect(perfect.speedBonus).toBe(75);
    expect(perfect.calmBonus).toBe(100);
    expect(perfect.total).toBe(1175);

    const withHints = scoreAttempt({ accuracy: 80, durationMs: 4000, targetDurationMs: 2000, hintsUsed: 2, misses: 3, completed: true });
    expect(withHints.calmBonus).toBe(50);
    expect(withHints.missPenalty).toBe(15);
    expect(withHints.total).toBeLessThan(perfect.total);
  });

  it("stars follow thresholds and hint discount", () => {
    const thresholds = { silver: 60, gold: 85 };
    expect(starsForResult({ accuracy: 100, completed: false, hintsUsed: 0 }, thresholds)).toBe(0);
    expect(starsForResult({ accuracy: 50, completed: true, hintsUsed: 0 }, thresholds)).toBe(1);
    expect(starsForResult({ accuracy: 60, completed: true, hintsUsed: 0 }, thresholds)).toBe(2);
    expect(starsForResult({ accuracy: 85, completed: true, hintsUsed: 0 }, thresholds)).toBe(3);
    expect(starsForResult({ accuracy: 85, completed: true, hintsUsed: 2 }, thresholds)).toBe(2);
  });

  it("builds a complete attempt result", () => {
    const result = buildAttemptResult(
      {
        levelId: "w1-l01",
        accuracy: 90,
        completed: true,
        durationMs: 12000,
        hintsUsed: 1,
        retries: 0,
        misses: 1,
        targetDurationMs: 20000,
      },
      1234,
    );
    expect(result).toMatchObject({ levelId: "w1-l01", completed: true, accuracy: 90, hintsUsed: 1, timestamp: 1234 });
    expect(result.score).toBeGreaterThan(900);
  });
});

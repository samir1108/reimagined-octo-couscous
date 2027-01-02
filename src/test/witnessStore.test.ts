import { describe, expect, it, beforeEach } from "vitest";
import {
  emptyProgress,
  loadProgress,
  mergeProgress,
  recordAttempt,
  saveProgress,
  starsForAccuracy,
  worldFromLevelId,
} from "@/games/witness/state/store";
import type { WitnessAttemptResult } from "@/games/witness/types";

const attempt = (levelId: string, accuracy: number, completed = true): WitnessAttemptResult => ({
  levelId,
  completed,
  accuracy,
  score: Math.round(accuracy * 10),
  durationMs: 30000,
  hintsUsed: 0,
  retries: 0,
  timestamp: Date.now(),
});

describe("THE WITNESS — progress store (W-07)", () => {
  beforeEach(() => localStorage.clear());

  it("maps level ids to worlds", () => {
    expect(worldFromLevelId("w1-l01")).toBe("arrival");
    expect(worldFromLevelId("w7-l15")).toBe("sanctuary");
    expect(worldFromLevelId("nonsense")).toBeNull();
  });

  it("records an attempt into level + world progress", () => {
    const p = recordAttempt(emptyProgress(), attempt("w1-l01", 92));
    expect(p.levels["w1-l01"]).toMatchObject({ completed: true, bestAccuracy: 92, stars: 3, attempts: 1 });
    expect(p.worlds.arrival.completedCount).toBe(1);
    expect(p.worlds.garden.unlocked).toBe(false);
  });

  it("keeps the best result across attempts", () => {
    let p = recordAttempt(emptyProgress(), attempt("w1-l01", 50));
    p = recordAttempt(p, attempt("w1-l01", 80));
    expect(p.levels["w1-l01"].bestAccuracy).toBe(80);
    expect(p.levels["w1-l01"].stars).toBe(2);
    expect(p.levels["w1-l01"].attempts).toBe(2);
  });

  it("unlocks the next world after all 15 levels of the previous one", () => {
    let p = emptyProgress();
    for (let i = 1; i <= 15; i += 1) p = recordAttempt(p, attempt(`w1-l${String(i).padStart(2, "0")}`, 75));
    expect(p.worlds.arrival.completedCount).toBe(15);
    expect(p.worlds.arrival.masteryCleared).toBe(true);
    expect(p.worlds.garden.unlocked).toBe(true);
    expect(p.worlds.sea.unlocked).toBe(false);
  });

  it("merges local and remote with per-level bests (conflict policy)", () => {
    const local = recordAttempt(emptyProgress(), attempt("w2-l03", 60));
    const remote = recordAttempt(emptyProgress(), attempt("w2-l03", 88));
    const merged = mergeProgress(local, remote);
    expect(merged.levels["w2-l03"].bestAccuracy).toBe(88);
    expect(merged.levels["w2-l03"].stars).toBe(2);
    expect(merged.levels["w2-l03"].attempts).toBe(1);
  });

  it("persists and reloads progress locally", () => {
    const p = recordAttempt(emptyProgress(), attempt("w3-l02", 71));
    saveProgress(p);
    const back = loadProgress();
    expect(back.levels["w3-l02"]).toMatchObject({ completed: true, bestAccuracy: 71 });
    expect(back.worlds.sea.completedCount).toBe(1);
  });

  it("star boundaries are stable", () => {
    expect(starsForAccuracy(0)).toBe(0);
    expect(starsForAccuracy(20)).toBe(1);
    expect(starsForAccuracy(70)).toBe(2);
    expect(starsForAccuracy(89)).toBe(2);
    expect(starsForAccuracy(90)).toBe(3);
  });
});

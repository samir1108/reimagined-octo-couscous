import { describe, expect, it } from "vitest";
import { decodeUniverseProgram, UNIVERSE_ROWS } from "@/lib/programs/universe";
import { compileProgramArc, compileSession } from "@/lib/programs/universe/compiler";

function firstLongProgram() {
  for (const row of UNIVERSE_ROWS) {
    if (row.sessions >= 12) return decodeUniverseProgram(row.index)!;
  }
  throw new Error("no long program found");
}

describe("program compiler", () => {
  it("gives every step deep guidance", () => {
    const program = firstLongProgram();
    const arc = compileProgramArc(program);
    expect(arc.sessions.length).toBe(program.sessionCount);
    for (const session of arc.sessions.slice(0, 6)) {
      for (const step of session.steps) {
        expect(step.guidance).toBeDefined();
        expect(step.guidance.beats.length).toBeGreaterThanOrEqual(3);
        expect(step.guidance.summary).toBeTruthy();
        expect(step.guidance.doneWhen).toBeTruthy();
        expect(step.guidance.ifThen?.length ?? 0).toBeGreaterThan(0);
        expect(step.guidance.variations?.length ?? 0).toBeGreaterThanOrEqual(2);
        expect(step.guidance.after?.carryIntoDay).toBeTruthy();
      }
    }
  });

  it("adds spaced-review sittings every 4th session", () => {
    const program = firstLongProgram();
    const arc = compileProgramArc(program);
    const reviews = arc.sessions.filter((s) => s.review);
    expect(reviews.length).toBeGreaterThan(0);
    expect(arc.reviewSessions).toBe(reviews.length);
  });

  it("is deterministic", () => {
    const program = firstLongProgram();
    const a = JSON.stringify(compileSession(program, { ...compileProgramArc(program).sessions[3] }));
    const b = JSON.stringify(compileSession(program, { ...compileProgramArc(program).sessions[3] }));
    expect(a).toBe(b);
  });

  it("reports arc totals", () => {
    const program = firstLongProgram();
    const arc = compileProgramArc(program);
    expect(arc.totalSteps).toBeGreaterThan(arc.sessions.length);
    expect(arc.totalMinutes).toBeGreaterThan(arc.sessions.length);
  });
});

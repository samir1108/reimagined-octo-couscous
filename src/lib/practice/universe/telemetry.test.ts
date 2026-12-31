import { beforeEach, describe, expect, it, vi } from "vitest";

const { trackMock } = vi.hoisted(() => ({ trackMock: vi.fn() }));
vi.mock("@/lib/observability", () => ({ track: trackMock }));

import { trackPracticeEvent } from "./telemetry";

describe("practice telemetry", () => {
  beforeEach(() => {
    trackMock.mockReset();
  });

  it("maps selected to practice_selected", () => {
    trackPracticeEvent("selected", { practiceId: "observation:L0:1", domainId: "observation" });
    expect(trackMock).toHaveBeenCalledWith("practice_selected", {
      surface: "practice_universe",
      practice_id: "observation:L0:1",
      domain_id: "observation",
    });
  });

  it("maps started to session_started with filtered props", () => {
    trackPracticeEvent("started", {
      practiceId: "observation:L0:1",
      mode: "guided",
      minutes: 2,
      unlockedLevel: null,
    });
    expect(trackMock).toHaveBeenCalledWith("session_started", {
      surface: "practice_universe",
      practice_id: "observation:L0:1",
      mode: "guided",
      minutes: 2,
    });
  });

  it("sends both practice_completed and session_completed on seal", () => {
    trackPracticeEvent("completed", {
      practiceId: "observation:L0:1",
      selfReport: 8,
      confidence: 7,
      durationSec: 120,
      unlockedLevel: "L1",
      completionPercent: 7,
    });
    const names = trackMock.mock.calls.map((call) => call[0]);
    expect(names).toEqual(["practice_completed", "session_completed"]);
    expect(trackMock.mock.calls[0][1]).toMatchObject({
      unlocked_level: "L1",
      completion_percent: 7,
      self_report: 8,
      confidence: 7,
      duration_sec: 120,
    });
  });

  it("maps abandoned to session_abandoned", () => {
    trackPracticeEvent("abandoned", { practiceId: "observation:L0:1", minutes: 1 });
    expect(trackMock).toHaveBeenCalledWith(
      "session_abandoned",
      expect.objectContaining({ practice_id: "observation:L0:1", minutes: 1 }),
    );
  });

  it("never throws if tracking fails", () => {
    trackMock.mockImplementation(() => {
      throw new Error("sink down");
    });
    expect(() => trackPracticeEvent("started", { practiceId: "x" })).not.toThrow();
  });
});

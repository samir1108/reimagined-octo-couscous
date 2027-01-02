import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EndEarlyDialog } from "@/components/session-shell/experience/screens/EndEarlyDialog";
import { SummaryScreen } from "@/components/session-shell/experience/screens/SummaryScreen";
import { ResumePrompt } from "@/components/session-shell/experience/screens/ResumePrompt";
import { RESUME_WINDOW_MS, resumeStatus } from "@/lib/session-shell/experience/resume";
import type { ComposedSession, StepResult } from "@/lib/session-shell/experience/types";

const SESSION: ComposedSession = {
  id: "cs-1",
  frameworkId: "mirror",
  title: "Look, Then Look Again",
  totalMinutes: 6,
  reasons: [],
  composerVersion: "rules-1",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle.", widgetId: "breath_orb" },
    { kind: "inquiry", beat: "peak", minutes: 2, title: "First look", line: "What repeats?", widgetId: "self_inquiry" },
    { kind: "intention", beat: "release", minutes: 2, title: "Name it", line: "One thing.", widgetId: "if_then_plan" },
  ],
};

const RESULTS: StepResult[] = [
  { index: 0, outcome: "completed", activeSeconds: 120 },
  { index: 1, outcome: "completed", activeSeconds: 100 },
  { index: 2, outcome: "skipped", activeSeconds: 0 },
];

describe("EndEarlyDialog", () => {
  it("offers the three honest choices and explains leaving", () => {
    const onKeep = vi.fn();
    const onSave = vi.fn();
    const onLeave = vi.fn();
    render(<EndEarlyDialog open onKeepGoing={onKeep} onEndAndSave={onSave} onLeaveWithoutSaving={onLeave} />);

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText(/does not delete anything a widget has already saved/i)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Keep going" }));
    fireEvent.click(screen.getByRole("button", { name: "End and save" }));
    fireEvent.click(screen.getByRole("button", { name: "Leave without saving" }));
    expect(onKeep).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("closes with Escape as Keep going", () => {
    const onKeep = vi.fn();
    render(<EndEarlyDialog open onKeepGoing={onKeep} onEndAndSave={vi.fn()} onLeaveWithoutSaving={vi.fn()} />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onKeep).toHaveBeenCalledTimes(1);
  });

  it("renders nothing when closed", () => {
    const { container } = render(
      <EndEarlyDialog open={false} onKeepGoing={vi.fn()} onEndAndSave={vi.fn()} onLeaveWithoutSaving={vi.fn()} />,
    );
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe("SummaryScreen", () => {
  it("reports real counts, minutes, reflections and mood without claims", () => {
    const onMoodAfter = vi.fn();
    const onReturn = vi.fn();
    render(
      <SummaryScreen
        session={SESSION}
        results={RESULTS}
        activeSeconds={220}
        reflections={[{ index: 1, text: "I keep avoiding the call." }]}
        saved
        streakDays={4}
        onMoodAfter={onMoodAfter}
        onReturn={onReturn}
      />,
    );

    expect(screen.getByText("Look, Then Look Again")).toBeTruthy();
    expect(screen.getByText("2 / 3")).toBeTruthy();
    expect(screen.getByText("4 min")).toBeTruthy();
    expect(screen.getByText("1")).toBeTruthy();
    expect(screen.getByText("Your words — only you can see these")).toBeTruthy();
    expect(screen.getByText("I keep avoiding the call.")).toBeTruthy();
    expect(screen.getByText("4 days in a row")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Steady" }));
    expect(onMoodAfter).toHaveBeenCalledWith("steady");
    fireEvent.click(screen.getByRole("button", { name: "Return to the orb" }));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it("does not count an all-skipped session and says so kindly", () => {
    render(
      <SummaryScreen
        session={SESSION}
        results={SESSION.steps.map((_, index) => ({ index, outcome: "skipped", activeSeconds: 0 }))}
        activeSeconds={30}
        saved
        onReturn={vi.fn()}
      />,
    );
    expect(screen.getByText(/not counted/i)).toBeTruthy();
    expect(screen.queryByText("days in a row")).toBeNull();
  });

  it("shows a not-saved-yet notice when the save failed", () => {
    render(
      <SummaryScreen session={SESSION} results={RESULTS} activeSeconds={100} saved={false} onReturn={vi.fn()} />,
    );
    expect(screen.getByText(/Not saved yet\./i)).toBeTruthy();
  });
});

describe("resume window", () => {
  it("offers resume within 30 minutes and expires after", () => {
    const now = 1_800_000_000_000;
    expect(resumeStatus(now - RESUME_WINDOW_MS, now)).toBe("resume");
    expect(resumeStatus(now - RESUME_WINDOW_MS - 1, now)).toBe("expired");
    expect(resumeStatus(Number.NaN, now)).toBe("expired");
  });

  it("prompts to resume or start fresh", () => {
    const onResume = vi.fn();
    const onFresh = vi.fn();
    render(<ResumePrompt title="Look, Then Look Again" onResume={onResume} onStartFresh={onFresh} />);
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    fireEvent.click(screen.getByRole("button", { name: "Start fresh" }));
    expect(onResume).toHaveBeenCalledTimes(1);
    expect(onFresh).toHaveBeenCalledTimes(1);
  });
});

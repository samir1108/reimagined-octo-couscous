import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { RevealScreen } from "@/components/session-shell/experience/screens/RevealScreen";
import { ChapterScreen } from "@/components/session-shell/experience/screens/ChapterScreen";
import { StepScreen } from "@/components/session-shell/experience/screens/StepScreen";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

const SESSION: ComposedSession = {
  id: "cs-test",
  frameworkId: "mirror",
  title: "Look, Then Look Again",
  totalMinutes: 6,
  reasons: ["fits feeling stuck", "suits your morning", "brings back inquiry", "fourth hidden"],
  composerVersion: "rules-1",
  steps: [
    { kind: "breath", beat: "arrive", minutes: 2, title: "Arrive", line: "Settle before you look.", widgetId: "breath_orb" },
    { kind: "inquiry", beat: "peak", minutes: 2, title: "First look", line: "What keeps repeating?", widgetId: "self_inquiry" },
    { kind: "intention", beat: "release", minutes: 2, title: "Name it", line: "One thing.", widgetId: "if_then_plan", optional: true },
  ],
};

describe("RevealScreen", () => {
  it("shows title, minutes, up to three reasons, and step list", () => {
    render(
      <RevealScreen
        session={SESSION}
        framework={{ id: "mirror", name: "Mirror" } as never}
        onEnter={vi.fn()}
        onAnother={vi.fn()}
        onBack={vi.fn()}
      />,
    );
    expect(screen.getByText("Look, Then Look Again")).toBeTruthy();
    expect(screen.getByText(/Mirror · 6 min/)).toBeTruthy();
    expect(screen.getByText("fits feeling stuck")).toBeTruthy();
    expect(screen.getByText("brings back inquiry")).toBeTruthy();
    expect(screen.queryByText("fourth hidden")).toBeNull();
    expect(screen.getByText("Arrive")).toBeTruthy();
    expect(screen.getByText("First look")).toBeTruthy();
    expect(screen.getByText("optional")).toBeTruthy();
  });

  it("wires the three actions", () => {
    const onEnter = vi.fn();
    const onAnother = vi.fn();
    const onBack = vi.fn();
    render(<RevealScreen session={SESSION} onEnter={onEnter} onAnother={onAnother} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: "Enter" }));
    fireEvent.click(screen.getByRole("button", { name: /Show another/i }));
    fireEvent.click(screen.getByRole("button", { name: /Back/i }));
    expect(onEnter).toHaveBeenCalledTimes(1);
    expect(onAnother).toHaveBeenCalledTimes(1);
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe("ChapterScreen", () => {
  afterEach(() => vi.useRealTimers());

  it("shows position and title, and advances after two seconds", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<ChapterScreen index={1} total={4} title="Second look" onDone={onDone} />);
    expect(screen.getByText("2 of 4")).toBeTruthy();
    expect(screen.getByText("Second look")).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(2000));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("skips on tap and clears the timer on unmount", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { unmount } = render(<ChapterScreen index={0} total={2} title="First" onDone={onDone} />);
    fireEvent.click(screen.getByRole("button", { name: /Skip chapter card/i }));
    expect(onDone).toHaveBeenCalledTimes(1);
    unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});

describe("StepScreen", () => {
  it("shows the instruction, the widget, pause and quiet skip", () => {
    const onPause = vi.fn();
    const onSkip = vi.fn();
    const { container } = render(
      <StepScreen
        session={SESSION}
        index={0}
        paused={false}
        onPause={onPause}
        onResume={vi.fn()}
        onComplete={vi.fn()}
        onSkip={onSkip}
      />,
    );
    expect(screen.getByText("Settle before you look.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Arrive" })).toBeTruthy();
    expect(container.querySelector('[data-widget-id="breath_orb"]')).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(onPause).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Skip this step/i }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("offers resume when paused and hides pause when unsupported", () => {
    const onResume = vi.fn();
    const { rerender } = render(
      <StepScreen
        session={SESSION}
        index={0}
        paused
        onPause={vi.fn()}
        onResume={onResume}
        onComplete={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(onResume).toHaveBeenCalledTimes(1);

    const journalSession: ComposedSession = {
      ...SESSION,
      steps: [
        { kind: "release", beat: "peak", minutes: 2, title: "Write", line: "Put it down.", widgetId: "free_write" },
      ],
    };
    rerender(
      <StepScreen
        session={journalSession}
        index={0}
        paused={false}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onComplete={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  });
});

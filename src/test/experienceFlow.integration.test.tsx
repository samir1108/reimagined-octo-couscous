import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { useExperienceMachine } from "@/lib/session-shell/experience/useExperienceMachine";
import { useHoldGesture } from "@/lib/session-shell/experience/useHoldGesture";
import { RevealScreen } from "@/components/session-shell/experience/screens/RevealScreen";
import { ChapterScreen } from "@/components/session-shell/experience/screens/ChapterScreen";
import { StepScreen } from "@/components/session-shell/experience/screens/StepScreen";
import { SummaryScreen } from "@/components/session-shell/experience/screens/SummaryScreen";
import { CINEMATIC_FRAMEWORKS } from "@/lib/session-shell/experience/frameworks";
import { composeSession } from "@/lib/session-shell/experience/composer/compose";
import { buildComposeContext } from "@/lib/session-shell/experience/composer/context";
import type { ComposedSession, StepResult } from "@/lib/session-shell/experience/types";

function persistenceResult() {
  return {
    id: "33333333-3333-4333-8333-333333333333",
    userId: "user-1",
    session: {
      frameworkId: "threshold",
      title: "The First Door",
      steps: TWO_STEP.steps,
      reasons: [],
      composerVersion: "rules-1",
    },
    results: [{ index: 0, outcome: "completed" as const, activeSeconds: 60 }],
    status: "completed" as const,
  };
}

const SESSION: ComposedSession = composeSession(
  buildComposeContext({
    now: new Date(2027, 0, 1, 9, 0),
    minutesAvailable: 20,
    availableWidgetIds: [
      "breath_orb",
      "meditation_timer",
      "body_scan",
      "self_inquiry",
      "free_write",
      "if_then_plan",
      "asana_flow",
    ],
  }),
  CINEMATIC_FRAMEWORKS,
)!;

const TWO_STEP: ComposedSession = {
  ...SESSION,
  id: "cs-flow",
  title: "The First Door",
  totalMinutes: 2,
  steps: [
    { kind: "breath", beat: "arrive", minutes: 1, title: "Arrive", line: "Breathe.", widgetId: "breath_orb" },
    { kind: "inquiry", beat: "peak", minutes: 1, title: "Crossing", line: "What are you avoiding?", widgetId: "self_inquiry" },
  ],
};

function FlowHarness() {
  const { state, send } = useExperienceMachine();
  const [results, setResults] = useState<StepResult[]>([]);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const hold = useHoldGesture({
    durationMs: 3000,
    onComplete: () => send({ type: "HOLD_COMPLETE" }),
  });

  useEffect(() => {
    if (hold.holding && state.phase === "idle") send({ type: "HOLD_START" });
    if (!hold.holding && state.phase === "holding") send({ type: "HOLD_RELEASE" });
  }, [hold.holding, state.phase, send]);

  useEffect(() => {
    if (state.phase === "composing") {
      send({ type: "SESSION_READY", totalSteps: TWO_STEP.steps.length });
    }
  }, [state.phase, send]);

  useEffect(() => {
    if (state.phase === "completing") {
      send({ type: "SAVED" });
    }
  }, [state.phase, send]);

  if (state.phase === "idle" || state.phase === "holding") {
    return (
      <>
        <button {...hold.handlers} style={hold.targetStyle} aria-label="Hold the orb">
          Hold
        </button>
        <p role="status">{hold.progress.toFixed(2)}</p>
      </>
    );
  }

  if (state.phase === "reveal") {
    return (
      <RevealScreen
        session={TWO_STEP}
        onEnter={() => send({ type: "ENTER" })}
        onAnother={() => send({ type: "ANOTHER" })}
        onBack={() => send({ type: "BACK" })}
      />
    );
  }

  if (state.phase === "chapter") {
    return (
      <ChapterScreen
        index={state.stepIndex}
        total={state.totalSteps}
        title={TWO_STEP.steps[state.stepIndex]?.title ?? ""}
        onDone={() => send({ type: "CHAPTER_DONE" })}
      />
    );
  }

  if (state.phase === "step") {
    const step = TWO_STEP.steps[state.stepIndex];
    return (
      <>
        <StepScreen
          session={TWO_STEP}
          index={state.stepIndex}
          paused={false}
          onPause={() => send({ type: "PAUSE" })}
          onResume={() => send({ type: "RESUME" })}
          onComplete={() => {
            setResults((prev) => [...prev, { index: state.stepIndex, outcome: "completed", activeSeconds: 10 }]);
            setActiveSeconds((value) => value + 10);
            send({ type: "COMPLETE" });
          }}
          onSkip={() => {
            setResults((prev) => [...prev, { index: state.stepIndex, outcome: "skipped", activeSeconds: 0 }]);
            send({ type: "SKIP" });
          }}
        />
        <button type="button" onClick={() => {
          setResults((prev) => [...prev, { index: state.stepIndex, outcome: "completed", activeSeconds: 10 }]);
          setActiveSeconds((value) => value + 10);
          send({ type: "COMPLETE" });
        }}>
          Test complete {step.title}
        </button>
      </>
    );
  }

  if (state.phase === "summary") {
    return (
      <SummaryScreen
        session={TWO_STEP}
        results={results}
        activeSeconds={activeSeconds}
        saved
        onReturn={() => send({ type: "RETURN" })}
      />
    );
  }

  return <p>{state.phase}</p>;
}

describe("cinematic flow integration", () => {
  afterEach(() => vi.useRealTimers());

  it("hold to reveal, then early release returns to idle", () => {
    vi.useFakeTimers();
    render(<FlowHarness />);
    const hold = screen.getByRole("button", { name: "Hold the orb" });

    fireEvent.keyDown(hold, { key: " ", repeat: false });
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.keyUp(hold, { key: " " });
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByRole("button", { name: "Hold the orb" })).toBeTruthy();

    fireEvent.keyDown(hold, { key: " ", repeat: false });
    act(() => vi.advanceTimersByTime(3200));
    act(() => vi.advanceTimersByTime(100));
    expect(screen.getByRole("heading", { name: TWO_STEP.title })).toBeTruthy();
  });

  it("completes a full sitting with one skip and lands on the honest summary", () => {
    vi.useFakeTimers();
    render(<FlowHarness />);

    const hold = screen.getByRole("button", { name: "Hold the orb" });
    fireEvent.keyDown(hold, { key: " ", repeat: false });
    act(() => vi.advanceTimersByTime(3200));
    act(() => vi.advanceTimersByTime(100));

    // Reveal -> enter
    fireEvent.click(screen.getByRole("button", { name: "Enter" }));
    // Chapter 1 -> wait
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByRole("heading", { name: "Arrive" })).toBeTruthy();

    // Skip the first step
    fireEvent.click(screen.getByRole("button", { name: /Skip this step/i }));
    // Chapter 2
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByRole("heading", { name: "Crossing" })).toBeTruthy();

    // Complete the second step through the harness
    fireEvent.click(screen.getByRole("button", { name: /Test complete Crossing/i }));

    // Completing -> summary
    expect(screen.getByText("1 / 2")).toBeTruthy();
    expect(screen.getByText("The First Door")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Return to the orb" })).toBeTruthy();
  });

  it("failed save then retry clears the outbox", async () => {
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
    const { persistExperience } = await import("@/lib/session-shell/experience/resilience");
    const { readExperienceOutbox, flushExperienceOutbox } = await import(
      "@/lib/session-shell/experience/data/outbox"
    );
    const input = persistenceResult();

    const first = await persistExperience(input, async () => ({ ok: false, id: input.id! }));
    expect(first.queued).toBe(true);
    expect(readExperienceOutbox()).toHaveLength(1);

    const flushed = await flushExperienceOutbox(async () => ({ ok: true, id: input.id! }));
    expect(flushed).toEqual({ saved: 1, remaining: 0 });
    expect(readExperienceOutbox()).toHaveLength(0);
  });

  it("keeps the legacy flow when the flag is off", async () => {
    const { useCinematicSessionFlow } = await import("@/lib/session-shell/featureFlags");
    const { renderHook } = await import("@testing-library/react");
    try {
      window.localStorage.clear();
    } catch {
      /* ignore */
    }
    const { result } = renderHook(() => useCinematicSessionFlow());
    expect(result.current).toBe(false);
  });
});



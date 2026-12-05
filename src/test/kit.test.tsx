import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

// jsdom lacks ResizeObserver; the rating slider's Radix primitive needs it.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;
import { StageFrame, TimerRing, TallyBadge } from "@/components/session-shell/kit/atoms";
import { COPY_RULES, intensityDots } from "@/components/session-shell/kit/tokens";
import {
  KitGuided,
  KitObservation,
  KitSelection,
  KitWriting,
} from "@/components/session-shell/kit/molecules";
import { StepWidget } from "@/components/session-shell/widgets/StepWidget";
import type { StepWidgetDefinition } from "@/lib/session-shell/widgets/types";

function definition(engine: StepWidgetDefinition["engine"], config: Record<string, unknown> = {}): StepWidgetDefinition {
  return {
    id: `test_${engine}`,
    label: "Test practice",
    family: "stillness",
    engine,
    description: "A clear test practice.",
    durationSeconds: 120,
    intensity: 2,
    tags: ["test"],
    config,
    note: "Stop whenever you want.",
  };
}

describe("kit tokens", () => {
  it("clamps intensity to the 1–5 dots", () => {
    expect(intensityDots(0)).toBe(1);
    expect(intensityDots(9)).toBe(5);
    expect(intensityDots(3)).toBe(3);
  });

  it("bans exclamation marks and gamified copy", () => {
    expect(COPY_RULES.banned.test("Crush your streak!")).toBe(true);
    expect(COPY_RULES.banned.test("Level up today")).toBe(true);
    expect(COPY_RULES.banned.test("Watch whatever appears.")).toBe(false);
  });
});

describe("kit atoms", () => {
  it("renders the stage frame with eyebrow, cue, why and safety", () => {
    render(
      <StageFrame
        eyebrow="stillness · 2 min"
        title="Test practice"
        cue="A clear test practice."
        why="Because it matters."
        intensity={2}
        progress={0.5}
        safety="Stop whenever you want."
      >
        <p>body</p>
      </StageFrame>,
    );
    expect(screen.getByText("stillness · 2 min")).toBeTruthy();
    expect(screen.getByText("Test practice")).toBeTruthy();
    expect(screen.getByText("Because it matters.")).toBeTruthy();
    expect(screen.getByRole("note")).toHaveTextContent("Stop whenever you want.");
    expect(screen.getByText("body")).toBeTruthy();
  });

  it("keeps the timer ring decorative and the tally live", () => {
    const { container } = render(<TimerRing progress={0.25} label="01:30" />);
    expect(screen.getByText("01:30")).toBeTruthy();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    render(<TallyBadge count={4} />);
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("noticed")).toBeTruthy();
  });
});

describe("kit molecules", () => {
  it("owns the frame for guided, and the engine renders bare", () => {
    const { container } = render(
      <KitGuided
        definition={definition("guided")}
        durationSeconds={120}
        phases={[{ label: "Breathe", seconds: 120, cue: "Follow the exhale." }]}
        onComplete={vi.fn()}
      />,
    );
    expect(container.querySelector('[data-molecule="phase-player"]')).toBeTruthy();
    expect(screen.getByText("Test practice")).toBeTruthy();
    expect(screen.getByText("Follow the exhale.")).toBeTruthy();
  });

  it("owns the frame for observation", () => {
    const { container } = render(
      <KitObservation
        definition={definition("observation")}
        durationSeconds={120}
        focus="open"
        allowLogging
        categories={["arose", "changed"]}
        showTimer
        showCounter
        onComplete={vi.fn()}
      />,
    );
    expect(container.querySelector('[data-molecule="observation-pad"]')).toBeTruthy();
    expect(screen.getByText("Test practice")).toBeTruthy();
  });

  it("owns the frame for writing, and the shared dock seals it", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <KitWriting
        definition={definition("writing")}
        durationSeconds={120}
        prompts={["What is true right now?"]}
        placeholder="Write what is true."
        minChars={10}
        maxChars={400}
        onComplete={onComplete}
      />,
    );
    expect(container.querySelector('[data-molecule="input-studio"]')).toBeTruthy();
    expect(screen.getByText("What is true right now?")).toBeTruthy();
    const dock = container.querySelector('[data-seal-dock="true"]') as HTMLElement;
    const seal = dock.querySelector("button") as HTMLButtonElement;
    expect(seal.disabled, "seal is gated until the minimum").toBe(true);
    fireEvent.change(screen.getByLabelText("What is true right now?"), {
      target: { value: "This is true enough." },
    });
    expect(seal.disabled).toBe(false);
    fireEvent.pointerDown(seal);
    act(() => vi.advanceTimersByTime(2100));
    expect(onComplete).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("owns the frame for selection, and the shared dock seals it", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <KitSelection
        definition={definition("selection")}
        durationSeconds={120}
        options={[
          { id: "a", label: "Option A" },
          { id: "b", label: "Option B" },
        ]}
        allowMultiple={false}
        showAsCards
        onComplete={onComplete}
      />,
    );
    expect(container.querySelector('[data-molecule="selector-pad"]')).toBeTruthy();
    const dock = container.querySelector('[data-seal-dock="true"]') as HTMLElement;
    expect(dock).toBeTruthy();
    const seal = dock.querySelector("button") as HTMLButtonElement;
    expect(seal.disabled, "seal is gated until a choice").toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Option A" }));
    expect(seal.disabled).toBe(false);
    fireEvent.pointerDown(seal);
    act(() => vi.advanceTimersByTime(2100));
    expect(onComplete).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe("every engine wears exactly one frame", () => {
  const configs: Record<string, Record<string, unknown>> = {
    timer: { mode: "countdown", gentleBell: false },
    breath: { pattern: "natural" },
    breath_hold: { rounds: 2 },
    checklist: { items: ["one", "two"], minSelections: 1 },
    rating: { prompt: "Rate", min: 0, max: 10 },
    body_map: { showLabels: true },
    inquiry: { question: "Who is aware?" },
    reflection: { guidedQuestions: ["What did you notice?"] },
    intention: { prompt: "One intention" },
    jap: { targetCount: 27, mantra: "Om" },
    emotion: { prompt: "Which feeling?", emotions: ["warm", "flat"] },
    guided: { phases: [{ label: "P", seconds: 60, cue: "c" }] },
    observation: { focus: "open" },
    writing: { prompts: ["What is true?"] },
    selection: { options: [{ id: "a", label: "A" }] },
    visualization: {},
  };

  it.each(Object.entries(configs))("%s renders one title and the kit frame", (engine, config) => {
    render(
      <StepWidget
        definition={definition(engine as StepWidgetDefinition["engine"], config)}
        durationSeconds={15}
        note="Stop whenever you want."
        onComplete={vi.fn()}
      />,
    );
    expect(screen.getAllByText("Test practice")).toHaveLength(1);
  });
});

describe("StepWidget routes the four engines through the kit", () => {
  const cases: Array<[StepWidgetDefinition["engine"], string]> = [
    ["guided", "phase-player"],
    ["observation", "observation-pad"],
    ["writing", "input-studio"],
    ["selection", "selector-pad"],
  ];

  it.each(cases)("routes %s", (engine, molecule) => {
    const { container } = render(
      <StepWidget
        definition={definition(engine, engine === "guided" ? { phases: [{ label: "P", seconds: 60, cue: "c" }] } : {})}
        durationSeconds={120}
        onComplete={vi.fn()}
      />,
    );
    expect(container.querySelector(`[data-molecule="${molecule}"]`)).toBeTruthy();
  });

  it("leaves the timer engine on its own path for now", () => {
    const { container } = render(
      <StepWidget definition={definition("timer")} durationSeconds={120} onComplete={vi.fn()} />,
    );
    expect(container.querySelector("[data-molecule]")).toBeNull();
  });

  it("gates the dock on intention and emotion too", () => {
    const { container: intention } = render(
      <StepWidget definition={definition("intention", { prompt: "Set it" })} durationSeconds={120} onComplete={vi.fn()} />,
    );
    const dock = intention.querySelector('[data-seal-dock="true"]') as HTMLElement;
    expect(dock).toBeTruthy();
    expect((dock.querySelector("button") as HTMLButtonElement).disabled).toBe(true);

    const { container: emotion } = render(
      <StepWidget
        definition={definition("emotion", { prompt: "Which?", emotions: ["warm", "flat"] })}
        durationSeconds={120}
        onComplete={vi.fn()}
      />,
    );
    const edock = emotion.querySelector('[data-seal-dock="true"]') as HTMLElement;
    expect(edock).toBeTruthy();
    expect((edock.querySelector("button") as HTMLButtonElement).disabled).toBe(true);
  });

  it("gives checklist the shell frame and the shared seal dock", () => {    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(
      <StepWidget
        definition={definition("checklist", { items: ["one", "two"], minSelections: 1 })}
        durationSeconds={120}
        onComplete={onComplete}
      />,
    );
    const dock = container.querySelector('[data-seal-dock="true"]') as HTMLElement;
    expect(dock).toBeTruthy();
    const seal = dock.querySelector("button") as HTMLButtonElement;
    expect(seal.disabled, "checklist gates the seal").toBe(true);
    fireEvent.click(screen.getByText("one"));
    expect(seal.disabled).toBe(false);
    fireEvent.pointerDown(seal);
    act(() => vi.advanceTimersByTime(2100));
    expect(onComplete).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
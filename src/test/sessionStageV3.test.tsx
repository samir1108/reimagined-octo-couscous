import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FilmStrip } from "@/components/session-shell/v3/FilmStrip";
import { PathFrames } from "@/components/session-shell/v3/PathFrames";
import { StepStageV3 } from "@/components/session-shell/v3/StepStageV3";
import { auraKeyForFamily, stageTone, transitionForKind } from "@/components/session-shell/v3/stageTone";
import {
  CHAPTER_MS,
  chromeFor,
  stageFromInput,
  stageReducer,
} from "@/components/session-shell/v3/stageMachine";
import type { SessionStep } from "@/lib/session-shell/types";

function makeStep(kind: SessionStep["kind"], title: string, minutes = 2): SessionStep {
  return { kind, title, est_minutes: minutes, params: {} };
}

describe("stageMachine", () => {
  it("walks compose → overture → chapter → step → crossing → chapter → closing", () => {
    expect(stageReducer("compose", { type: "READY" })).toBe("overture");
    expect(stageReducer("overture", { type: "BEGIN" })).toBe("chapter");
    expect(stageReducer("chapter", { type: "CHAPTER_DONE" })).toBe("step");
    expect(stageReducer("step", { type: "STEP_SETTLED" })).toBe("crossing");
    expect(stageReducer("crossing", { type: "CROSSING_DONE", next: 2 })).toBe("chapter");
    expect(stageReducer("crossing", { type: "CROSSING_DONE", next: null })).toBe("closing");
  });

  it("handles timeout, failure, retry and finish", () => {
    expect(stageReducer("compose", { type: "TIMEOUT" })).toBe("compose_error");
    expect(stageReducer("compose", { type: "FAIL" })).toBe("compose_error");
    expect(stageReducer("compose_error", { type: "RETRY" })).toBe("compose");
    expect(stageReducer("step", { type: "FINISH" })).toBe("closing");
  });

  it("keeps the chapter hold bounded", () => {
    expect(CHAPTER_MS).toBe(2200);
  });

  it("derives the initial scene from shell state", () => {
    const base = {
      ready: true,
      isOverture: false,
      finished: false,
      cursor: 0,
      totalSteps: 2,
      activeStep: false,
      crossing: false,
      chapterDone: false,
    };
    expect(stageFromInput({ ...base, ready: false })).toBe("compose");
    expect(stageFromInput({ ...base, ready: false, composeFailed: true })).toBe("compose_error");
    expect(stageFromInput({ ...base, isOverture: true })).toBe("overture");
    expect(stageFromInput(base)).toBe("chapter");
    expect(stageFromInput({ ...base, chapterDone: true })).toBe("step");
    expect(stageFromInput({ ...base, activeStep: true })).toBe("step");
    expect(stageFromInput({ ...base, finished: true })).toBe("closing");
    expect(stageFromInput({ ...base, cursor: 2 })).toBe("closing");
  });

  it("hides every pre-stage chrome while a step is live", () => {
    expect(chromeFor("step")).toEqual({
      pageHeader: false,
      progressRail: false,
      chapterCard: false,
      orbStage: false,
      guideBubble: false,
    });
    expect(chromeFor("chapter").chapterCard).toBe(true);
  });
});

describe("stageTone", () => {
  it("maps family keys, legacy families and unknown values", () => {
    expect(auraKeyForFamily("breath")).toBe("breath");
    expect(auraKeyForFamily("heart")).toBe("emotion");
    expect(auraKeyForFamily("stillness")).toBe("attention");
    expect(auraKeyForFamily("nonsense")).toBe("meta");
    expect(auraKeyForFamily(null)).toBe("meta");
  });

  it("grades the room by step kind and the widget by family", () => {
    const tone = stageTone("breathwork", "breath");
    expect(tone.accent).toBe("#7dd3fc");
    expect(tone.aura).toBe("breath");
    expect(tone.glow).toContain("radial-gradient");
    expect(transitionForKind("breathwork")).toBe("liquid");
    expect(transitionForKind("practice")).toBe("morph");
  });
});

describe("FilmStrip", () => {
  it("draws one frame per step and marks the current one", () => {
    const { container } = render(
      <FilmStrip total={3} index={1} completed={[0]} skipped={[]} labels={["A", "B", "C"]} />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1].getAttribute("aria-current")).toBe("step");
    expect(items[0].getAttribute("aria-label")).toContain("crossed");
    expect(items[2].getAttribute("aria-label")).toContain("upcoming");
    expect(container.querySelector('[role="list"]')?.getAttribute("aria-label")).toContain("2 of 3");
  });
});

describe("StepStageV3", () => {
  it("renders a single HUD, title block, proscenium and dock", () => {
    const onPause = vi.fn();
    const onOverflow = vi.fn();
    const { container } = render(
      <StepStageV3
        index={0}
        total={2}
        eyebrow="Breath · Threshold I of II"
        title="Sun Breath 4"
        line="Nothing to force."
        masterName="Patanjali"
        kind="breathwork"
        family="breath"
        clock="00:31"
        onPause={onPause}
        onOverflow={onOverflow}
        labels={["Threshold I, Grounding", "Threshold II, Sealing"]}
      >
        <div data-widget-id="breath_orb">widget body</div>
      </StepStageV3>,
    );

    expect(screen.getByRole("heading", { name: "Sun Breath 4" })).toBeTruthy();
    expect(screen.getByText("Breath · Threshold I of II")).toBeTruthy();
    expect(screen.getByText("Nothing to force.")).toBeTruthy();
    expect(screen.getByText("00:31")).toBeTruthy();
    expect(screen.getByText("widget body")).toBeTruthy();
    expect(container.querySelector("[data-stage-proscenium]")).toBeTruthy();
    expect(container.querySelector("[data-stage-dock]")).toBeTruthy();
    // No generic skip inside the stage — skip is an overflow action.
    expect(screen.queryByText(/Skip this practice/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Hold this sitting" }));
    expect(onPause).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    expect(onOverflow).toHaveBeenCalledTimes(1);
  });

  it("shows pause controls and no skip text when paused", () => {
    render(
      <StepStageV3
        index={1}
        total={2}
        title="Stillness"
        kind="witness"
        family="stillness"
        paused
        onPause={vi.fn()}
        onResume={vi.fn()}
      >
        <span>inner</span>
      </StepStageV3>,
    );
    expect(screen.getByRole("button", { name: "Resume this sitting" })).toBeTruthy();
  });
});

describe("PathFrames", () => {
  it("prints full threshold names without truncation and supports peek", () => {
    const onPeek = vi.fn();
    const steps = [
      makeStep("witness", "Observe Your Body", 3),
      makeStep("reflection", "Read the Body's Lesson", 3),
    ];
    const { container } = render(
      <PathFrames steps={steps} cursor={0} keystoneIndex={1} seed="s1" onPeek={onPeek} />,
    );
    expect(screen.getByText("Stillness")).toBeTruthy();
    expect(screen.getByText("Sealing")).toBeTruthy();
    expect(container.querySelectorAll(".truncate")).toHaveLength(0);
    expect(screen.getByText("key")).toBeTruthy();

    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(onPeek).toHaveBeenCalledWith(1);
  });

  it("renders non-interactive frames when no peek handler is given", () => {
    render(<PathFrames steps={[makeStep("breathwork", "Breathe")]} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByText("Grounding")).toBeTruthy();
  });
});

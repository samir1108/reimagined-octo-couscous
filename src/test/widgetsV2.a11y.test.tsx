import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

const stub = () => undefined;
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver?: typeof ResizeObserverStub }).ResizeObserver ??= ResizeObserverStub;

import { BreathPacer, CounterPad, MeditationClock, ScaleRow } from "@/components/session-shell/widgets-v2/primitives";

describe("widgets v2 accessibility", () => {
  it("exposes a scale as a labelled group of toggle buttons", () => {
    render(<ScaleRow value={4} onChange={stub} min={0} max={5} low="low" high="high" />);
    const group = screen.getByRole("group", { name: /scale, 0 to 5/i });
    expect(group).toBeTruthy();
    for (let i = 0; i <= 5; i += 1) {
      const button = screen.getByRole("button", { name: String(i) });
      expect(button.getAttribute("aria-pressed")).toBe(i === 4 ? "true" : "false");
    }
  });

  it("announces the breath phase and exposes progress to assistive tech", () => {
    render(<BreathPacer seconds={60} onComplete={stub} />);
    expect(screen.getByRole("progressbar", { name: "Breathing progress" })).toBeTruthy();
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toContain("Breathing practice ready");
  });

  it("exposes a countdown timer with a human-readable label", () => {
    render(<MeditationClock seconds={120} onComplete={stub} />);
    const timer = screen.getByRole("timer");
    expect(timer.getAttribute("aria-label")).toBe("2 minutes 0 seconds remaining");
  });

  it("announces the counter value and reports progress toward the target", () => {
    render(<CounterPad target={4} label="breaths" onComplete={stub} />);
    const progress = screen.getByRole("progressbar", { name: "Count progress" });
    expect(progress.getAttribute("aria-valuemax")).toBe("4");
    expect(progress.getAttribute("aria-valuenow")).toBe("0");
    const addButton = screen.getByRole("button", { name: "Add one breaths" });
    expect(addButton).toBeTruthy();
  });
});

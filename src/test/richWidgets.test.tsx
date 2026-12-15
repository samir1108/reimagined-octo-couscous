import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { LivingMindWidget } from "@/components/session-shell/widgets/rich/LivingMindWidget";
import { InnerWeatherWidget } from "@/components/session-shell/widgets/rich/InnerWeatherWidget";
import { GapWidget } from "@/components/session-shell/widgets/rich/GapWidget";

/**
 * The flagship rich widgets replace generic engine renderers for existing
 * catalog ids. These tests pin the completion contract: finishing reports
 * honest counts (never inflated), and the hold-first flow gates its text
 * step behind actually holding the ring.
 */

describe("LivingMindWidget", () => {
  it("finishing immediately reports zero released/labeled — no free credit", () => {
    const onComplete = vi.fn();
    render(<LivingMindWidget durationSeconds={180} prompt="Notice thoughts." onComplete={onComplete} />);
    fireEvent.click(screen.getByText(/Finish observing/));
    expect(onComplete).toHaveBeenCalledTimes(1);
    const payload = onComplete.mock.calls[0][0] as Record<string, unknown>;
    expect(payload.released).toBe(0);
    expect(payload.labeled).toBe(0);
    expect(payload.total).toBe(7);
    expect(typeof payload.durationSec).toBe("number");
  });

  it("renders seven catchable thought particles", () => {
    render(<LivingMindWidget durationSeconds={180} onComplete={vi.fn()} />);
    expect(screen.getAllByLabelText(/thought/i).length).toBeGreaterThanOrEqual(7);
  });
});

describe("InnerWeatherWidget", () => {
  it("snapshots the chosen condition with intensity and energy", () => {
    const onComplete = vi.fn();
    render(<InnerWeatherWidget onComplete={onComplete} />);
    fireEvent.click(screen.getByText(/Snapshot this weather/));
    const payload = onComplete.mock.calls[0][0] as Record<string, unknown>;
    expect(payload.condition).toBe("cloud"); // default sky
    expect(payload.intensity).toBe(5);
    expect(payload.energy).toBe(5);
  });

  it("changing the sky changes the snapshot", () => {
    const onComplete = vi.fn();
    render(<InnerWeatherWidget onComplete={onComplete} />);
    fireEvent.click(screen.getByText("Storm"));
    fireEvent.click(screen.getByText(/Snapshot this weather/));
    const payload = onComplete.mock.calls[0][0] as Record<string, unknown>;
    expect(payload.condition).toBe("storm");
  });
});

describe("GapWidget", () => {
  it("starts at the hold ring, not at the text box", () => {
    render(<GapWidget onComplete={vi.fn()} />);
    expect(screen.getByText(/press & hold/i)).toBeTruthy();
    expect(screen.queryByPlaceholderText(/open the app/i)).toBeNull();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  computeElapsed,
  formatClock,
  useStepClock,
} from "@/lib/session-shell/experience/useStepClock";

function setVisibility(value: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("step clock", () => {
  afterEach(() => {
    vi.useRealTimers();
    setVisibility("visible");
  });

  it("formats clock values without ever showing 0:60", () => {
    expect(formatClock(-500)).toBe("0:00");
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(59_999)).toBe("0:59");
    expect(formatClock(60_000)).toBe("1:00");
    expect(formatClock(125_000)).toBe("2:05");
  });

  it("computes elapsed time from timestamps", () => {
    expect(computeElapsed(5_000, null, 999_999)).toBe(5_000);
    expect(computeElapsed(5_000, 10_000, 13_500)).toBe(8_500);
    expect(computeElapsed(0, 10_000, 5_000)).toBe(0);
  });

  it("excludes paused time from elapsed", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T10:00:00Z"));
    const { result } = renderHook(() => useStepClock({ durationMs: 60_000 }));

    act(() => vi.advanceTimersByTime(4000));
    expect(result.current.elapsedMs).toBeGreaterThanOrEqual(4000);

    act(() => result.current.pause());
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.elapsedMs).toBeLessThan(5000);
    expect(result.current.running).toBe(false);

    act(() => result.current.resume());
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.elapsedMs).toBeGreaterThanOrEqual(7000);
    expect(result.current.elapsedMs).toBeLessThan(9000);
    expect(result.current.formattedElapsed).toBe("0:07");
  });

  it("freezes on hidden tab and requires an explicit resume", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T10:00:00Z"));
    const { result } = renderHook(() => useStepClock({ durationMs: 60_000 }));

    act(() => vi.advanceTimersByTime(5000));
    const beforeHidden = result.current.elapsedMs;

    act(() => {
      setVisibility("hidden");
    });
    expect(result.current.hiddenPaused).toBe(true);
    expect(result.current.running).toBe(false);

    act(() => vi.advanceTimersByTime(600_000));
    expect(result.current.elapsedMs).toBeLessThan(beforeHidden + 1000);

    act(() => {
      setVisibility("visible");
      vi.advanceTimersByTime(4000);
    });
    // Still not running: the user must choose to resume.
    expect(result.current.running).toBe(false);
    expect(result.current.elapsedMs).toBeLessThan(beforeHidden + 1000);

    act(() => result.current.resume());
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.elapsedMs).toBeGreaterThanOrEqual(beforeHidden + 1500);
  });

  it("fires onComplete once when duration passes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-01T10:00:00Z"));
    const onComplete = vi.fn();
    renderHook(() => useStepClock({ durationMs: 1000, onComplete }));

    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

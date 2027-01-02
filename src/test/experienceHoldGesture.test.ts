import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { stageOf, useHoldGesture } from "@/lib/session-shell/experience/useHoldGesture";

function pointerDown(pointerId = 1) {
  return {
    button: 0,
    pointerId,
    preventDefault: vi.fn(),
    currentTarget: { setPointerCapture: vi.fn() },
  } as unknown as React.PointerEvent;
}

function pointerUp(pointerId = 1) {
  return { pointerId, preventDefault: vi.fn() } as unknown as React.PointerEvent;
}

function keyEvent(key: string, repeat = false) {
  return { key, repeat, preventDefault: vi.fn() } as unknown as React.KeyboardEvent;
}

describe("hold gesture", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("maps progress to four stages", () => {
    expect(stageOf(0)).toBe(0);
    expect(stageOf(0.33)).toBe(1);
    expect(stageOf(0.66)).toBe(2);
    expect(stageOf(1)).toBe(3);
  });

  it("completes after three seconds of holding and fires once", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const stages: number[] = [];
    const { result } = renderHook(() =>
      useHoldGesture({ durationMs: 3000, onComplete, onStageChange: (stage) => stages.push(stage) }),
    );

    act(() => result.current.handlers.onPointerDown(pointerDown()));
    expect(result.current.holding).toBe(true);

    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.progress).toBeGreaterThan(0.3);
    expect(result.current.stage).toBe(1);

    act(() => vi.advanceTimersByTime(2300));
    expect(result.current.progress).toBe(1);
    expect(result.current.completed).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(stages).toContain(3);
  });

  it("drains the ring on early release and cancels", () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    const onComplete = vi.fn();
    const { result } = renderHook(() =>
      useHoldGesture({ durationMs: 3000, drainMs: 1000, onCancel, onComplete }),
    );

    act(() => result.current.handlers.onPointerDown(pointerDown()));
    act(() => vi.advanceTimersByTime(1000));
    const mid = result.current.progress;
    expect(mid).toBeGreaterThan(0);

    act(() => result.current.handlers.onPointerUp(pointerUp()));
    expect(result.current.holding).toBe(false);

    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.progress).toBe(0);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("supports Space and Enter keys and ignores key repeat", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { result } = renderHook(() => useHoldGesture({ durationMs: 1000, onComplete }));

    act(() => result.current.handlers.onKeyDown(keyEvent(" ", false)));
    act(() => result.current.handlers.onKeyDown(keyEvent(" ", true)));
    expect(result.current.holding).toBe(true);

    act(() => vi.advanceTimersByTime(1200));
    expect(onComplete).toHaveBeenCalledTimes(1);

    act(() => result.current.reset());
    act(() => result.current.handlers.onKeyDown(keyEvent("Enter", false)));
    expect(result.current.holding).toBe(true);
    act(() => result.current.handlers.onKeyUp(keyEvent("Enter")));
    expect(result.current.holding).toBe(false);
  });

  it("cancels when the window loses focus", () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    const { result } = renderHook(() => useHoldGesture({ durationMs: 3000, drainMs: 1000, onCancel }));

    act(() => result.current.handlers.onPointerDown(pointerDown()));
    act(() => vi.advanceTimersByTime(600));
    act(() => {
      window.dispatchEvent(new Event("blur"));
    });
    act(() => vi.advanceTimersByTime(1200));
    expect(result.current.holding).toBe(false);
    expect(result.current.progress).toBe(0);
    expect(onCancel).toHaveBeenCalled();
  });

  it("does not start when disabled", () => {
    const { result } = renderHook(() => useHoldGesture({ disabled: true }));
    act(() => result.current.handlers.onPointerDown(pointerDown()));
    expect(result.current.holding).toBe(false);
  });

  it("disables selection and touch scroll in the target style", () => {
    const { result } = renderHook(() => useHoldGesture());
    expect(result.current.targetStyle.touchAction).toBe("none");
    expect(result.current.targetStyle.userSelect).toBe("none");
  });
});

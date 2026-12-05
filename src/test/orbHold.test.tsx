import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoldOrb } from "@/components/session-shell/widgets/HoldOrb";
import { orb } from "@/lib/session-shell/orb";

describe("orb lifecycle", () => {
  beforeEach(() => orb.reset());

  it("moves through the acts of a sitting", () => {
    expect(orb.get().phase).toBe("dormant");

    orb.wake();
    expect(orb.get().phase).toBe("wake");

    orb.breathe("morning");
    expect(orb.get().gate).toBe("morning");
    expect(orb.get().phase).toBe("breathe");

    orb.settle("night");
    expect(orb.get().gate).toBe("night");
    expect(orb.get().phase).toBe("settle");

    orb.mirror("guided", 6);
    expect(orb.get().engine).toBe("guided");
    expect(orb.get().intensity).toBe(5);

    orb.thread();
    expect(orb.get().phase).toBe("thread");

    orb.exhale();
    expect(orb.get().phase).toBe("exhale");
  });

  it("holds and resumes without changing the act", () => {
    orb.mirror("observation", 2);
    orb.pause();
    expect(orb.get().paused).toBe(true);
    expect(orb.get().phase).toBe("mirror");
    orb.resume();
    expect(orb.get().paused).toBe(false);
  });

  it("notifies subscribers on every transition and unsubscribes cleanly", () => {
    const listener = vi.fn();
    const stop = orb.subscribe(listener);
    orb.wake();
    orb.breathe("dawn");
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    orb.exhale();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("HoldOrb", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("commits only when the ring closes", () => {
    const onComplete = vi.fn();
    render(<HoldOrb onComplete={onComplete} holdMs={200} label="Begin" />);
    const button = screen.getByRole("button", { name: /Begin/i });

    fireEvent.pointerDown(button);
    act(() => vi.advanceTimersByTime(120));
    expect(onComplete).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(140));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("releases early without committing", () => {
    const onComplete = vi.fn();
    const onCancel = vi.fn();
    render(<HoldOrb onComplete={onComplete} onCancel={onCancel} holdMs={400} label="Open" />);
    const button = screen.getByRole("button", { name: /Open/i });

    fireEvent.pointerDown(button);
    act(() => vi.advanceTimersByTime(150));
    fireEvent.pointerUp(button);
    act(() => vi.advanceTimersByTime(400));

    expect(onComplete).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard hold and exposes progress semantics", () => {
    const onComplete = vi.fn();
    render(<HoldOrb onComplete={onComplete} holdMs={200} label="Seal" />);
    const button = screen.getByRole("button", { name: /Seal/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    fireEvent.keyDown(button, { key: " " });
    expect(button).toHaveAttribute("aria-pressed", "true");
    act(() => vi.advanceTimersByTime(260));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("is inert when disabled", () => {
    const onComplete = vi.fn();
    render(<HoldOrb onComplete={onComplete} holdMs={100} label="Begin" disabled />);
    const button = screen.getByRole("button", { name: /Begin/i });
    expect(button).toBeDisabled();
    fireEvent.pointerDown(button);
    act(() => vi.advanceTimersByTime(200));
    expect(onComplete).not.toHaveBeenCalled();
  });
});
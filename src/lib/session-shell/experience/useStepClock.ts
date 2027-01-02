import { useCallback, useEffect, useRef, useState } from "react";

export interface StepClockOptions {
  /** Planned step length in milliseconds. Used only for remaining/progress. */
  durationMs?: number;
  /** Start the clock as soon as the hook mounts. Default true. */
  autoStart?: boolean;
  /** Called once when the clock passes durationMs while running. */
  onComplete?: () => void;
}

export interface StepClock {
  elapsedMs: number;
  remainingMs: number;
  formattedElapsed: string;
  formattedRemaining: string;
  running: boolean;
  /** True when the tab was hidden and the user must explicitly resume. */
  hiddenPaused: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
}

/**
 * Format milliseconds as m:ss. Seconds are floored and always 0-59 so a value
 * like "0:60" can never be shown.
 */
export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Pure pause-aware elapsed calculation: accumulated + (now - startedAt). */
export function computeElapsed(accumulatedMs: number, startedAt: number | null, now: number): number {
  if (startedAt === null) return Math.max(0, accumulatedMs);
  return Math.max(0, accumulatedMs + Math.max(0, now - startedAt));
}

/**
 * Timestamp-based step clock.
 *
 * Elapsed time is always derived from timestamps (never counted by intervals).
 * Pausing adds the completed segment to `accumulated` and clears `startedAt`.
 * When the tab becomes hidden the clock freezes and marks `hiddenPaused`; time
 * spent hidden is never counted, and returning to the tab requires an explicit
 * `resume()` call so the user decides to continue.
 */
export function useStepClock({ durationMs = 0, autoStart = true, onComplete }: StepClockOptions = {}): StepClock {
  const accumulatedRef = useRef(0);
  const startedAtRef = useRef<number | null>(autoStart ? Date.now() : null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(autoStart);
  const [hiddenPaused, setHiddenPaused] = useState(false);

  // Re-render from timestamps while running.
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const next = computeElapsed(accumulatedRef.current, startedAtRef.current, Date.now());
      setElapsedMs(next);
      if (durationMs > 0 && next >= durationMs && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [running, durationMs]);

  // Hidden tab freezes practice time; returning never auto-resumes.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (startedAtRef.current !== null) {
          accumulatedRef.current = computeElapsed(accumulatedRef.current, startedAtRef.current, Date.now());
          startedAtRef.current = null;
          setElapsedMs(accumulatedRef.current);
          setRunning(false);
          setHiddenPaused(true);
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const start = useCallback(() => {
    accumulatedRef.current = 0;
    completedRef.current = false;
    startedAtRef.current = Date.now();
    setElapsedMs(0);
    setHiddenPaused(false);
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (startedAtRef.current !== null) {
      accumulatedRef.current = computeElapsed(accumulatedRef.current, startedAtRef.current, Date.now());
      startedAtRef.current = null;
      setElapsedMs(accumulatedRef.current);
    }
    setRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (startedAtRef.current === null) startedAtRef.current = Date.now();
    setHiddenPaused(false);
    setRunning(true);
  }, []);

  const remainingMs = Math.max(0, durationMs - elapsedMs);

  return {
    elapsedMs,
    remainingMs,
    formattedElapsed: formatClock(elapsedMs),
    formattedRemaining: formatClock(remainingMs),
    running,
    hiddenPaused,
    start,
    pause,
    resume,
  };
}

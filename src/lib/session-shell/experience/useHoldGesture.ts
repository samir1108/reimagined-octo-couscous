import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type HoldStage = 0 | 1 | 2 | 3;

export interface HoldGestureOptions {
  /** Total hold duration. Default 3000ms. */
  durationMs?: number;
  /** Drain duration when released early. Default 1000ms. */
  drainMs?: number;
  disabled?: boolean;
  onProgress?: (progress: number, stage: HoldStage) => void;
  onComplete?: () => void;
  onCancel?: () => void;
  onStageChange?: (stage: HoldStage) => void;
}

export interface HoldGestureHandlers {
  onPointerDown: (event: React.PointerEvent) => void;
  onPointerUp: (event: React.PointerEvent) => void;
  onPointerCancel: (event: React.PointerEvent) => void;
  onLostPointerCapture: (event: React.PointerEvent) => void;
  onContextMenu: (event: React.MouseEvent) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onKeyUp: (event: React.KeyboardEvent) => void;
}

export interface HoldGestureResult {
  progress: number;
  holding: boolean;
  completed: boolean;
  stage: HoldStage;
  handlers: HoldGestureHandlers;
  cancel: () => void;
  reset: () => void;
  /** Inline style the target should spread (disables selection and scroll gestures). */
  targetStyle: React.CSSProperties;
}

export function stageOf(progress: number): HoldStage {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

/**
 * Press-and-hold gesture. Works with pointer, touch and Space/Enter.
 *
 * - Pointer is captured on press and released/cancelled on pointerup, cancel,
 *   lost capture or window blur.
 * - Releasing early drains the ring (~1s) instead of snapping to zero.
 * - Reaching 100% fires onComplete exactly once and vibrates where supported.
 */
export function useHoldGesture({
  durationMs = 3000,
  drainMs = 1000,
  disabled = false,
  onProgress,
  onComplete,
  onCancel,
  onStageChange,
}: HoldGestureOptions = {}): HoldGestureResult {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [completed, setCompleted] = useState(false);

  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const startRef = useRef(0);
  const tickRef = useRef<number | null>(null);
  const drainRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const stageRef = useRef<HoldStage>(0);
  const completedRef = useRef(false);

  const callbacks = useRef({ onProgress, onComplete, onCancel, onStageChange });
  callbacks.current = { onProgress, onComplete, onCancel, onStageChange };

  const clearTimers = useCallback(() => {
    if (tickRef.current !== null) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
    if (drainRef.current !== null) {
      window.clearInterval(drainRef.current);
      drainRef.current = null;
    }
  }, []);

  const applyProgress = useCallback((value: number) => {
    const next = Math.max(0, Math.min(1, value));
    progressRef.current = next;
    setProgress(next);
    const stage = stageOf(next);
    if (stage !== stageRef.current) {
      stageRef.current = stage;
      callbacks.current.onStageChange?.(stage);
    }
    callbacks.current.onProgress?.(next, stage);
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    holdingRef.current = false;
    completedRef.current = true;
    setHolding(false);
    setCompleted(true);
    applyProgress(1);
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(20);
      }
    } catch {
      /* vibration is optional and unsupported on iOS Safari */
    }
    callbacks.current.onComplete?.();
  }, [applyProgress, clearTimers]);

  const drain = useCallback(() => {
    const from = progressRef.current;
    if (from <= 0) {
      callbacks.current.onCancel?.();
      return;
    }
    const startedAt = Date.now();
    drainRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const next = from * (1 - Math.min(1, elapsed / drainMs));
      applyProgress(next);
      if (elapsed >= drainMs) {
        clearTimers();
        applyProgress(0);
        callbacks.current.onCancel?.();
      }
    }, 16);
  }, [applyProgress, clearTimers, drainMs]);

  const cancelHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    clearTimers();
    drain();
  }, [clearTimers, drain]);

  const begin = useCallback(() => {
    if (disabled || holdingRef.current || completedRef.current) return;
    clearTimers();
    if (progressRef.current > 0) {
      // Start fresh if a drained ring was left partially filled.
      applyProgress(0);
    }
    holdingRef.current = true;
    setHolding(true);
    startRef.current = Date.now();
    tickRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const next = Math.min(1, elapsed / durationMs);
      applyProgress(next);
      if (next >= 1) finish();
    }, 16);
  }, [applyProgress, clearTimers, disabled, durationMs, finish]);

  const reset = useCallback(() => {
    clearTimers();
    holdingRef.current = false;
    completedRef.current = false;
    setHolding(false);
    setCompleted(false);
    stageRef.current = 0;
    applyProgress(0);
  }, [applyProgress, clearTimers]);

  // Cancel an in-flight hold if the window loses focus (phone call, app switch).
  useEffect(() => {
    if (!holding) return;
    const onBlur = () => cancelHold();
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [holding, cancelHold]);

  useEffect(() => clearTimers, [clearTimers]);

  const handlers = useMemo<HoldGestureHandlers>(
    () => ({
      onPointerDown: (event) => {
        if (disabled) return;
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault?.();
        pointerIdRef.current = event.pointerId ?? null;
        try {
          event.currentTarget?.setPointerCapture?.(event.pointerId);
        } catch {
          /* capture unsupported */
        }
        begin();
      },
      onPointerUp: (event) => {
        if (pointerIdRef.current !== null && event.pointerId !== pointerIdRef.current) return;
        pointerIdRef.current = null;
        cancelHold();
      },
      onPointerCancel: () => {
        pointerIdRef.current = null;
        cancelHold();
      },
      onLostPointerCapture: () => {
        pointerIdRef.current = null;
        cancelHold();
      },
      onContextMenu: (event) => event.preventDefault(),
      onKeyDown: (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (event.repeat) return;
        begin();
      },
      onKeyUp: (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        cancelHold();
      },
    }),
    [begin, cancelHold, disabled],
  );

  return {
    progress,
    holding,
    completed,
    stage: stageOf(progress),
    handlers,
    cancel: cancelHold,
    reset,
    targetStyle: { touchAction: "none", userSelect: "none", WebkitUserSelect: "none" },
  };
}

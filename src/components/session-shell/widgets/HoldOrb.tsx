"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface HoldOrbProps {
  /** What committing does. */
  onComplete: () => void;
  /** Called when the hold is released early. Optional. */
  onCancel?: () => void;
  label?: string;
  hint?: string;
  holdMs?: number;
  disabled?: boolean;
  variant?: "pill" | "orb";
  className?: string;
}

/**
 * HoldOrb — commit by holding, pause by releasing.
 *
 * One control: press and hold until the ring closes. Releasing early returns
 * to rest and calls onCancel. Keyboard Space/Enter hold works the same way.
 * The ring is the only progress surface, so the gesture is legible without copy.
 */
export function HoldOrb({
  onComplete,
  onCancel,
  label = "Begin",
  hint,
  holdMs = 2000,
  disabled = false,
  variant = "pill",
  className,
}: HoldOrbProps) {
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [held, setHeld] = useState(false);
  const startRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const clear = useCallback(() => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const release = useCallback(
    (commit: boolean) => {
      clear();
      const wasHeld = startRef.current != null;
      startRef.current = null;
      setHeld(false);
      setProgress(commit ? 1 : 0);
      if (commit && wasHeld && !doneRef.current) {
        doneRef.current = true;
        onComplete();
        // Re-arm after a beat so the same instance can seal again later.
        window.setTimeout(() => {
          doneRef.current = false;
          setProgress(0);
        }, 600);
      } else if (!commit && wasHeld) {
        onCancel?.();
        window.setTimeout(() => setProgress(0), 0);
      }
    },
    [clear, onComplete, onCancel],
  );

  const begin = useCallback(() => {
    if (disabled || doneRef.current || startRef.current != null) return;
    startRef.current = Date.now();
    setHeld(true);
    setProgress(0);
    timerRef.current = window.setInterval(() => {
      if (startRef.current == null) return;
      const elapsed = Date.now() - startRef.current;
      const next = Math.min(1, elapsed / holdMs);
      setProgress(next);
      if (next >= 1) release(true);
    }, 24);
  }, [disabled, holdMs, release]);

  useEffect(() => () => clear(), [clear]);

  const pct = Math.round(progress * 100);
  const size = variant === "orb" ? 132 : 44;
  const stroke = variant === "orb" ? 4 : 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        begin();
      }}
      onPointerUp={() => release(progress >= 1)}
      onPointerLeave={() => {
        if (startRef.current != null) release(false);
      }}
      onPointerCancel={() => release(false)}
      onKeyDown={(event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        begin();
      }}
      onKeyUp={(event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        release(false);
      }}
      aria-label={`${label} — hold ${Math.round(holdMs / 1000)} seconds`}
      aria-describedby={hint ? "hold-orb-hint" : undefined}
      aria-pressed={held}
      className={cn(
        "relative inline-flex select-none items-center justify-center gap-2 rounded-full border transition-colors",
        variant === "pill" ? "h-11 px-5" : "h-36 w-36",
        disabled
          ? "cursor-not-allowed border-border/30 text-muted-foreground/50"
          : held
            ? "border-primary/60 bg-primary/10 text-primary"
            : "border-border/45 bg-background/40 text-foreground/85 hover:border-primary/40 hover:text-foreground",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={variant === "orb" ? "absolute inset-0" : "absolute inset-0 h-full w-full"}
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className={reduce ? "" : "transition-[stroke-dashoffset] duration-100 ease-linear"}
        />
      </svg>
      <span className={cn("relative", variant === "orb" ? "font-display text-sm tracking-[0.16em] uppercase" : "text-sm")}>
        {variant === "orb" ? label : held ? `${pct}%` : label}
      </span>
      {hint && variant === "orb" && (
        <span id="hold-orb-hint" className="absolute -bottom-7 text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70">
          {hint}
        </span>
      )}
    </button>
  );
}
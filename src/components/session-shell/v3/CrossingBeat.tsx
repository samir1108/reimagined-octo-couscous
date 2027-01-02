import { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CROSSING_MS } from "./stageMachine";

export interface CrossingBeatProps {
  /** e.g. "I" */
  roman: string;
  /** "crossed" | "not taken" */
  outcome?: "crossed" | "not_taken";
  /** The widget's own summary or "Not counted". */
  capture?: string | null;
  onDone: () => void;
}

/**
 * CrossingBeat — the 1.4s beat between thresholds. It replaces the old
 * done-chip and breath-pause feed items with one frame.
 */
export function CrossingBeat({ roman, outcome = "crossed", capture, onDone }: CrossingBeatProps) {
  const reduce = useReducedMotion();
  const doneRef = useRef(false);
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const ms = reduce ? 120 : CROSSING_MS;
    const timer = window.setTimeout(finish, ms);
    const onKey = () => finish();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, reduce]);

  const crossed = outcome === "crossed";

  return (
    <motion.section
      role="status"
      aria-live="polite"
      onClick={finish}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.35 }}
      className="flex min-h-full cursor-pointer flex-col items-center justify-center px-6 text-center"
    >
      <p className="text-[10px] uppercase tracking-[0.34em] text-primary/80">Threshold {roman}</p>
      <h2 className="mt-3 font-display text-[30px] leading-tight tracking-tight text-foreground sm:text-[36px]">
        {crossed ? "crossed" : "Not taken"}
      </h2>
      <span
        aria-hidden="true"
        className="mt-5 block h-px w-16"
        style={{ background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.7), transparent)" }}
      />
      {capture ? (
        <p className="mt-4 max-w-sm text-sm italic leading-relaxed text-foreground/75">{capture}</p>
      ) : null}
    </motion.section>
  );
}

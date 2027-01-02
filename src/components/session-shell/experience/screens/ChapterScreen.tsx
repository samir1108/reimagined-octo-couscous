import { useCallback, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface ChapterScreenProps {
  index: number;
  total: number;
  title: string;
  onDone: () => void;
  /** How long the chapter card holds before continuing. Default 2000ms. */
  durationMs?: number;
}

/**
 * Chapter title card shown between steps. It lasts two seconds, a tap skips
 * it, and it never counts as practice time.
 */
export function ChapterScreen({ index, total, title, onDone, durationMs = 2000 }: ChapterScreenProps) {
  const reduce = useReducedMotion();
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const timer = window.setTimeout(finish, durationMs);
    return () => window.clearTimeout(timer);
  }, [finish, durationMs]);

  return (
    <section
      aria-labelledby="chapter-title"
      className="relative mx-auto flex min-h-[60vh] w-full max-w-xl items-center justify-center px-4 text-center"
    >
      <button
        type="button"
        onClick={finish}
        aria-label="Skip chapter card"
        autoFocus
        className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      />
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none relative space-y-3 py-8"
      >
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground/80">
          {index + 1} of {total}
        </p>
        <h2
          id="chapter-title"
          data-cinematic-heading
          tabIndex={-1}
          className="font-display text-3xl leading-tight tracking-tight text-foreground outline-none sm:text-4xl"
        >
          {title}
        </h2>
      </motion.div>
    </section>
  );
}

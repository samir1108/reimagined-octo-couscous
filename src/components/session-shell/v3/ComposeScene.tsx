import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { CinematicOrb } from "../CinematicOrb";

export interface ComposeSceneProps {
  /** Eyebrow, e.g. "Morning · 12 min". */
  eyebrow?: string;
  /** Rotating stage line, e.g. "Choosing the first threshold…". */
  stageLine?: string;
  timedOut?: boolean;
  failed?: boolean;
  onRetry?: () => void;
  onSimple?: () => void;
  onCancel?: () => void;
}

/**
 * ComposeScene — the first frame of the sitting. Words and an orb, never a
 * skeleton: a line that keeps moving, a soft timeout, one action per failure.
 */
export function ComposeScene({
  eyebrow,
  stageLine = "Reading your morning…",
  timedOut = false,
  failed = false,
  onRetry,
  onSimple,
  onCancel,
}: ComposeSceneProps) {
  const reduce = useReducedMotion();
  const errored = timedOut || failed;

  return (
    <section
      aria-live="polite"
      className="relative flex min-h-full flex-col items-center justify-end px-6 pb-24 text-center"
    >
      {!errored ? <CinematicOrb state="composing" /> : null}

      {errored ? (
        <motion.div
          role="alert"
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4 }}
          className="w-full max-w-sm"
        >
          <h2 className="font-display text-2xl leading-tight tracking-tight text-foreground">
            {failed ? "Could not reach the composer." : "Still composing — one more breath."}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {failed
              ? "Your words and intention are safe. Try again, or take a simple sitting."
              : "The threads are taking a little longer to gather."}
          </p>
          <div className="mt-6 flex flex-col gap-2">
            {onRetry ? (
              <Button onClick={onRetry} className="w-full rounded-full">
                Try again
              </Button>
            ) : null}
            {onSimple ? (
              <Button variant="outline" onClick={onSimple} className="w-full rounded-full">
                Use a simple sitting
              </Button>
            ) : null}
            {onCancel ? (
              <Button variant="ghost" onClick={onCancel} className="w-full rounded-full text-muted-foreground">
                Cancel
              </Button>
            ) : null}
          </div>
        </motion.div>
      ) : (
        <>
          {eyebrow ? (
            <p className="text-[10px] uppercase tracking-[0.28em] text-primary/80">{eyebrow}</p>
          ) : null}
          <h2 className="mt-2 font-display text-[28px] leading-tight tracking-tight text-foreground sm:text-[34px]">
            Preparing your sitting
          </h2>
          <motion.p
            key={stageLine}
            initial={reduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduce ? 0 : 0.4 }}
            className="mt-2 text-sm italic text-muted-foreground"
          >
            {stageLine}
          </motion.p>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="mt-10 text-[10px] uppercase tracking-[0.25em] text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              Cancel
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}

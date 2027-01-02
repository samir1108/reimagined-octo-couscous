import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionStep } from "@/lib/session-shell/types";

export interface CinematicSessionProgressProps {
  steps: SessionStep[];
  cursor: number;
  completedIndices?: number[];
  skippedIndices?: number[];
  paused?: boolean;
}

type StepStatus = "done" | "skipped" | "current" | "pending";

function statusOf(
  index: number,
  cursor: number,
  completedIndices: number[],
  skippedIndices: number[],
): StepStatus {
  if (skippedIndices.includes(index)) return "skipped";
  if (completedIndices.includes(index) || index < cursor) return "done";
  if (index === cursor) return "current";
  return "pending";
}

/**
 * Thin segmented progress line + full step-list overlay.
 *
 * Replaces the large progress card. One thin line of segments is always
 * visible; tapping it opens the whole sitting as a dialog. Inside the dialog
 * no step name is ever truncated and the focus starts on the close control.
 * Everything collapses to an instant swap under reduced motion.
 */
export function CinematicSessionProgress({
  steps,
  cursor,
  completedIndices = [],
  skippedIndices = [],
  paused = false,
}: CinematicSessionProgressProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const total = steps.length;
  const current = Math.min(Math.max(cursor, 0), Math.max(total - 1, 0));
  const doneCount = steps.filter((_, index) => statusOf(index, cursor, completedIndices, skippedIndices) === "done").length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open, close]);

  if (!total) return null;

  return (
    <>
      <div className={cn("relative z-10 px-4 pt-2 sm:px-6", paused && "opacity-60")}>
        <div className="mx-auto w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={`Session progress, ${doneCount} of ${total} steps crossed. Open step list.`}
            className="group block w-full rounded-xl px-1 py-1.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <div className="flex h-3 w-full items-center gap-1" aria-hidden>
              {steps.map((step, index) => {
                const status = statusOf(index, cursor, completedIndices, skippedIndices);
                return (
                  <span
                    key={`${step.title}-${index}`}
                    className={cn(
                      "h-1 min-w-0 flex-1 rounded-full transition-all duration-500",
                      status === "done" && "bg-primary/85",
                      status === "current" && "bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.65)]",
                      status === "skipped" && "border border-dashed border-border/70 bg-transparent",
                      status === "pending" && "bg-border/50 group-hover:bg-border/80",
                    )}
                  />
                );
              })}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums text-foreground/80">
              <span>
                Step {Math.min(current + 1, total)} of {total}
              </span>
              <span>{percent}%</span>
            </div>
          </button>

          <p aria-live="polite" aria-atomic="true" className="sr-only">
            {cursor >= total ? "All steps crossed." : `Now on step ${Math.min(current + 1, total)} of ${total}: ${steps[current]?.title ?? ""}`}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="cinematic-step-list"
            className="fixed inset-0 z-[90] flex items-end justify-center bg-background/80 p-0 backdrop-blur-sm sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cinematic-step-list-title"
              initial={reduce ? undefined : { opacity: 0, y: 24, scale: 0.98 }}
              animate={reduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border/50 bg-background/95 shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border/40 px-5 py-4">
                <div className="min-w-0">
                  <h2 id="cinematic-step-list-title" className="text-sm font-medium text-foreground">
                    This sitting
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    {doneCount} of {total} crossed
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close step list"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border/50 text-foreground/80 transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <ol className="overflow-y-auto px-3 py-3">
                {steps.map((step, index) => {
                  const status = statusOf(index, cursor, completedIndices, skippedIndices);
                  const minutes = Math.max(1, Math.round(Number(step.est_minutes) || 1));
                  return (
                    <li
                      key={`${step.title}-${index}`}
                      aria-current={status === "current" ? "step" : undefined}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl px-3 py-3",
                        status === "current" && "bg-primary/[0.07] ring-1 ring-inset ring-primary/30",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] tabular-nums",
                          status === "done" && "border-primary/60 bg-primary/20 text-primary",
                          status === "current" && "border-primary/60 text-primary",
                          status === "skipped" && "border-dashed border-border/60 text-muted-foreground",
                          status === "pending" && "border-border/60 text-muted-foreground",
                        )}
                      >
                        {status === "skipped" ? "–" : index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block break-words text-[15px] leading-snug",
                            status === "current" ? "text-foreground" : "text-foreground/85",
                          )}
                        >
                          {step.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          {minutes} min
                          {status === "done" ? " · crossed" : status === "skipped" ? " · not taken" : status === "current" ? " · you are here" : ""}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/**
 * CurriculumSessionRunner — runs a composed curriculum session step by step.
 *
 * It never renders a new practice engine: every step resolves its widget id
 * through the shared step-widget catalog, so the curriculum and the catalog
 * can never drift apart.
 */
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { Button } from "@/design-system";
import { StepWidget } from "@/components/session-shell/widgets/StepWidget";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import type { CurriculumPractice, CurriculumSession } from "@/lib/practice/curriculum";

interface CurriculumSessionRunnerProps {
  session: CurriculumSession;
  onClose: () => void;
  onComplete?: (sealed: CurriculumPractice[]) => void;
}

const STEP_LABEL: Record<string, string> = {
  arrive: "Arrive",
  practice: "Practice",
  integrate: "Integrate",
  close: "Close",
};

export function CurriculumSessionRunner({ session, onClose, onComplete }: CurriculumSessionRunnerProps) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [sealed, setSealed] = useState<CurriculumPractice[]>([]);

  const step = session.steps[index];
  const definition = useMemo(() => (step ? getStepWidget(step.practice.widgetId) : undefined), [step]);

  const advance = (practice: CurriculumPractice) => {
    setSealed((current) => [...current, practice]);
    if (index + 1 >= session.steps.length) {
      setDone(true);
      return;
    }
    setIndex(index + 1);
  };

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-background/95 backdrop-blur-md">
      <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-primary/70 font-display">
              Curriculum session
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-foreground">{session.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {done ? `${session.steps.length} steps complete` : `Step ${index + 1} of ${session.steps.length}`} ·{" "}
              {session.totalMinutes} min · {session.band}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session"
            className="rounded-full border border-border/40 p-2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress rail */}
        <div className="mt-4 flex gap-1.5">
          {session.steps.map((entry, position) => (
            <div
              key={`${entry.practice.id}-${position}`}
              className={`h-1 flex-1 rounded-full transition-colors ${
                done || position < index
                  ? "bg-primary"
                  : position === index
                    ? "bg-primary/60"
                    : "bg-border/50"
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 rounded-3xl border border-border/40 bg-card/50 p-7 text-center"
            >
              <Check className="mx-auto h-8 w-8 text-primary" />
              <h3 className="mt-3 font-display text-lg font-semibold text-foreground">Session sealed</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {sealed.length} practices sealed · {sealed.reduce((total, practice) => total + practice.durationMinutes, 0)} min
              </p>
              <ul className="mx-auto mt-4 max-w-sm space-y-1.5 text-left">
                {sealed.map((practice) => (
                  <li key={practice.id} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary/80" />
                    <span>
                      {practice.stage.name} · {practice.domainLabel} · L{practice.level}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex justify-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    onComplete?.(sealed);
                    onClose();
                  }}
                >
                  Return to the library
                </Button>
              </div>
            </motion.div>
          ) : step ? (
            <motion.div
              key={step.practice.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-6 space-y-4"
            >
              <div className="rounded-3xl border border-border/40 bg-card/40 p-5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/80">
                  {STEP_LABEL[step.role] ?? step.role} · sub-level {step.practice.subLevel} ·{" "}
                  {step.practice.durationMinutes} min
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
                  {step.practice.levelName} — {step.practice.stage.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {step.practice.domainLabel} · level {step.practice.level} · {step.practice.widgetLabel}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {step.practice.instructions.map((line) => (
                    <li key={line} className="text-sm leading-relaxed text-foreground/85">
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] text-muted-foreground/80">{step.practice.completionCriteria}</p>
              </div>

              {definition ? (
                <div className="rounded-3xl border border-border/40 bg-card/30 p-4">
                  <StepWidget
                    definition={definition}
                    title={step.practice.title}
                    prompt={step.practice.instructions[1]}
                    overrides={{ durationSeconds: step.practice.durationMinutes * 60 }}
                    onComplete={() => advance(step.practice)}
                    onSkip={() => advance(step.practice)}
                  />
                </div>
              ) : (
                <div className="rounded-3xl border border-border/40 bg-card/30 p-5">
                  <p className="text-sm text-muted-foreground">
                    This practice names a widget the catalog does not have yet. Seal it when the time is up.
                  </p>
                  <Button className="mt-3" onClick={() => advance(step.practice)}>
                    Seal this step
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

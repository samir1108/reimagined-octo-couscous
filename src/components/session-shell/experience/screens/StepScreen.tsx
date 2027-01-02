import { useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { useControlIdle } from "@/lib/session-shell/useControlIdle";
import { getWidgetRegistryEntry } from "@/lib/session-shell/experience/widgets/registry";
import { CinematicWidgetAdapter } from "@/lib/session-shell/experience/widgets/adapter";
import { safetyLineFor } from "@/lib/session-shell/experience/safety";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

export interface StepScreenProps {
  session: ComposedSession;
  index: number;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

/**
 * Cinematic step screen.
 * One task on screen: the instruction line, the widget, a quiet Skip, and a
 * Pause control when the widget supports it. The action bar is sticky so it
 * stays visible above a mobile keyboard, and fades after three seconds idle.
 */
export function StepScreen({
  session,
  index,
  paused,
  onPause,
  onResume,
  onComplete,
  onSkip,
}: StepScreenProps) {
  const step = session.steps[index];
  const reduceMotion = Boolean(useReducedMotion());
  const controlsIdle = useControlIdle(true);

  if (!step) return null;

  const entry = getWidgetRegistryEntry(step.widgetId);
  const supportsPause = entry?.supportsPause ?? false;

  return (
    <section
      aria-labelledby="step-title"
      className="mx-auto w-full max-w-xl px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-4"
    >
      <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground/80">
        Step {index + 1} of {session.steps.length} · {step.minutes} min
      </p>
      <h2
        id="step-title"
        data-cinematic-heading
        tabIndex={-1}
        className="mt-2 font-display text-2xl leading-tight tracking-tight text-foreground outline-none sm:text-3xl"
      >
        {step.title}
      </h2>
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-foreground/85">{step.line}</p>
      {safetyLineFor(step.kind) ? (
        <p
          role="note"
          className="mt-3 rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85"
        >
          {safetyLineFor(step.kind)}
        </p>
      ) : null}

      <div className="mt-5">
        <CinematicWidgetAdapter
          step={step}
          paused={paused}
          reducedMotion={reduceMotion}
          onComplete={onComplete}
          onSkip={onSkip}
        />
      </div>

      <div
        className={cn(
          "sticky bottom-0 z-20 mt-6 flex items-center justify-between gap-3 border-t border-border/30 bg-background/80 py-3 backdrop-blur-md transition-opacity duration-300 focus-within:opacity-100 hover:opacity-100",
          controlsIdle ? "opacity-30" : "opacity-100",
        )}
      >
        <div className="flex items-center gap-2">
          {supportsPause ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => (paused ? onResume() : onPause())}
              className="rounded-full"
            >
              {paused ? "Resume" : "Pause"}
            </Button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full px-4 py-2 text-xs text-muted-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        >
          Skip this step
        </button>
      </div>
    </section>
  );
}

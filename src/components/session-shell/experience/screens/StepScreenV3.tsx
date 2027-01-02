import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { getWidgetRegistryEntry } from "@/lib/session-shell/experience/widgets/registry";
import { CinematicWidgetAdapter } from "@/lib/session-shell/experience/widgets/adapter";
import { safetyLineFor } from "@/lib/session-shell/experience/safety";
import { getWidgetDef } from "@/lib/session-shell/widgets-v2/catalog";
import { StepStageV3 } from "../../v3/StepStageV3";
import type { ComposedSession } from "@/lib/session-shell/experience/types";

export interface StepScreenV3Props {
  session: ComposedSession;
  index: number;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

/**
 * StepScreenV3 — the cinematic experience's step, hosted on the shared V3 stage.
 * The stage owns the HUD, title block, aura, film-strip dock and idle chrome;
 * the widget adapter stays the protagonist; skip and safety live in the sheet.
 */
export function StepScreenV3({
  session,
  index,
  paused,
  onPause,
  onResume,
  onComplete,
  onSkip,
}: StepScreenV3Props) {
  const step = session.steps[index];
  const reduceMotion = Boolean(useReducedMotion());
  const [menuOpen, setMenuOpen] = useState(false);

  if (!step) return null;

  const entry = getWidgetRegistryEntry(step.widgetId);
  const supportsPause = entry?.supportsPause ?? false;
  const family = getWidgetDef(step.widgetId)?.family;
  const safety = safetyLineFor(step.kind);

  return (
    <>
      <StepStageV3
        index={index}
        total={session.steps.length}
        eyebrow={`Step ${index + 1} of ${session.steps.length} · ${step.minutes} min`}
        title={step.title}
        line={step.line}
        kind={step.kind}
        family={family}
        paused={paused}
        onPause={supportsPause ? onPause : undefined}
        onResume={supportsPause ? onResume : undefined}
        onOverflow={() => setMenuOpen(true)}
        labels={session.steps.map((s, i) => `Step ${i + 1}, ${s.title}`)}
      >
        <CinematicWidgetAdapter
          step={step}
          paused={paused}
          reducedMotion={reduceMotion}
          onComplete={onComplete}
          onSkip={onSkip}
        />
      </StepStageV3>

      {menuOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Step options"
          className="fixed inset-0 z-[80] flex items-end justify-center bg-background/70 px-4 pb-6 backdrop-blur-sm sm:items-center"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-3 rounded-3xl border border-border/40 bg-card/95 p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">
              {step.title} · {step.minutes} min
            </p>
            <p className="text-sm leading-relaxed text-foreground/85">{step.line}</p>
            {safety ? (
              <p className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
                {safety}
              </p>
            ) : null}
            <div className="flex flex-col gap-2 pt-1">
              <Button
                variant="ghost"
                onClick={() => {
                  setMenuOpen(false);
                  onSkip();
                }}
                className="w-full rounded-full text-muted-foreground hover:text-foreground"
              >
                Skip this step
              </Button>
              <Button variant="ghost" onClick={() => setMenuOpen(false)} className="w-full rounded-full">
                Keep going
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

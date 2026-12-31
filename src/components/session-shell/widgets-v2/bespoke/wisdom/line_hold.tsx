import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function LineHoldWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ step: number; breaths: number }>(def.id, { step: 0, breaths: 0 });
  const step = Math.max(0, Math.min(2, draft.step));
  const breaths = Math.max(0, Math.min(10, draft.breaths));

  return (
    <WidgetStage family={def.family}>
      <div className="space-y-4 text-center">
        <p className="flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.26em] text-muted-foreground">
          <span aria-hidden className="h-px w-3 bg-gradient-to-r from-primary/60 to-transparent" />
          <span>Step {step + 1} of 3</span>
        </p>

        {step === 0 ? (
          <div className="space-y-4">
            <div className="relative grid place-items-center py-3">
              <motion.span
                aria-hidden
                className="pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
                animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [0.94, 1.06, 0.94] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                aria-hidden
                className="relative grid h-28 w-28 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.36),transparent_72%)]"
                animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
              </motion.div>
            </div>
            <p className="font-serif text-xl text-foreground/95">Let one line find you.</p>
            <div className="flex justify-center">
              <PrimarySeal
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, step: 1 }));
                }}
                label="Find the line"
              />
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-6">
              <p className="font-serif text-2xl leading-relaxed text-foreground/95">Ten slow breaths</p>
              <p className="mt-1 text-sm text-muted-foreground">Let the line settle while you breathe.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2" aria-hidden>
              {Array.from({ length: 10 }, (_, dot) => (
                <span
                  key={dot}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-all duration-300",
                    dot < breaths
                      ? "bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]"
                      : dot === breaths
                        ? "border border-primary/60 bg-primary/25"
                        : "bg-border/50",
                  )}
                />
              ))}
            </div>
            <p className="text-[11px] tabular-nums text-muted-foreground">
              {breaths} / 10 breaths
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="ghost"
                className="rounded-full"
                disabled={breaths >= 10}
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, breaths: Math.min(10, prev.breaths + 1) }));
                }}
              >
                Count one breath
              </Button>
              <PrimarySeal
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, step: 2 }));
                }}
                disabled={breaths < 10}
                label="Continue"
              />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-7">
              <p className="font-serif text-2xl leading-relaxed text-foreground/95">Let it go</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Whatever the line gave you, keep it loosely. Return to the room.
              </p>
            </div>
            <div className="flex justify-center">
              <PrimarySeal
                onClick={() => {
                  hapticSeal();
                  clearWidgetDraft(def.id);
                  session.complete({ breaths });
                }}
                label="Let it go"
              />
            </div>
          </div>
        ) : null}
      </div>
    </WidgetStage>
  );
}

import { useEffect, useRef, useState } from "react";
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

type Focus = "breath" | "sound";

export function AttentionShiftWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [focus, setFocus] = useWidgetDraft<Focus>(def.id, "breath");
  const [shifts, setShifts] = useWidgetDraft<number>(`${def.id}:shifts`, 0);
  const [running, setRunning] = useState(false);
  const focusRef = useRef<Focus>(focus);
  focusRef.current = focus;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const next: Focus = focusRef.current === "breath" ? "sound" : "breath";
      setFocus(next);
      setShifts((prev) => prev + 1);
      hapticStep();
    }, 6000);
    return () => window.clearInterval(id);
  }, [running, setFocus, setShifts]);

  const shift = () => {
    const next: Focus = focus === "breath" ? "sound" : "breath";
    setFocus(next);
    setShifts((prev) => prev + 1);
    hapticStep();
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {shifts} {shifts === 1 ? "shift" : "shifts"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setRunning((value) => !value)} className="rounded-full">
              {running ? "Pause" : "Begin shifting"}
            </Button>
            <PrimarySeal
              onClick={() => {
                setRunning(false);
                clearWidgetDraft(def.id);
                clearWidgetDraft(`${def.id}:shifts`);
                hapticSeal();
                session.complete({ shifts, focus });
              }}
              label="Seal the shift"
            />
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Attention moves between two points. Follow it without forcing.
        </p>
        <div className="relative grid grid-cols-2 gap-3">
          {(["breath", "sound"] as const).map((pole) => {
            const active = focus === pole;
            return (
              <button
                key={pole}
                type="button"
                onClick={() => {
                  if (focus !== pole) shift();
                }}
                aria-pressed={active}
                className={cn(
                  "relative grid h-36 place-items-center overflow-hidden rounded-3xl border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  active
                    ? "border-primary/55 bg-primary/[0.10] shadow-[inset_0_1px_0_hsl(0_0%_100%/0.08),0_18px_44px_-26px_hsl(var(--primary)/0.95)]"
                    : "border-border/30 bg-card/20 hover:border-primary/35",
                )}
              >
                {active && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.24),transparent_68%)]"
                    initial={false}
                    animate={reduceMotion ? undefined : { opacity: [0.55, 1, 0.55], scale: [0.96, 1.03, 0.96] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
                <span className="relative grid place-items-center gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      "h-3 w-3 rounded-full transition-all duration-300",
                      active ? "bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.9)]" : "bg-border/70",
                    )}
                  />
                  <span className={cn("text-sm capitalize transition-colors", active ? "text-foreground" : "text-foreground/60")}>
                    {pole}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {`Attention resting on ${focus}. ${shifts} shifts so far.`}
        </p>
      </div>
    </WidgetStage>
  );
}

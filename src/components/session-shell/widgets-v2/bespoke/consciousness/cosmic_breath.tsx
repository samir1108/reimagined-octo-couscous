import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function CosmicBreathWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useWidgetDraft<number>(def.id, 0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setCycles((prev) => prev + 1);
      hapticStep();
    }, 10_000);
    return () => window.clearInterval(id);
  }, [running, setCycles]);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {cycles} {cycles === 1 ? "cycle" : "cycles"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setRunning((value) => !value)} className="rounded-full">
              {running ? "Pause" : cycles ? "Resume" : "Begin breathing"}
            </Button>
            <PrimarySeal
              onClick={() => {
                setRunning(false);
                hapticSeal();
                clearWidgetDraft(def.id);
                session.complete({ cycles });
              }}
              label="Keep the breath"
            />
          </div>
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-64 place-items-center overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_120%,hsl(var(--primary)/0.30),transparent_65%)]">
          {Array.from({ length: 24 }, (_, star) => (
            <motion.span
              key={star}
              aria-hidden
              className="absolute h-1 w-1 rounded-full bg-white/50"
              style={{ left: `${(star * 37) % 94 + 3}%`, top: `${(star * 53) % 70 + 6}%` }}
              animate={reduceMotion ? undefined : { opacity: [0.15, 0.75, 0.15] }}
              transition={{ duration: 4 + (star % 5), repeat: Infinity, ease: "easeInOut", delay: star * 0.2 }}
            />
          ))}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute h-52 w-52 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
            animate={reduceMotion || !running ? undefined : { opacity: [0.55, 0.95, 0.55] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="relative grid h-36 w-36 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.40),transparent_72%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_-32px_hsl(var(--primary)/0.9)]"
            animate={reduceMotion ? undefined : running ? { scale: [0.86, 1.14, 0.86] } : { scale: 1 }}
            transition={running && !reduceMotion ? { duration: 10, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
          >
            <span className="pointer-events-none absolute inset-4 rounded-full border border-white/[0.07]" />
            <span className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_22px_hsl(var(--primary)/0.9)]" />
          </motion.div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {running ? "Breathing with the cosmos. Inhale four, exhale six." : "Cosmic breath ready."}
        </p>
        <p className="text-center text-[11px] italic text-muted-foreground">
          Inhale four, exhale six. Space is not somewhere else.
        </p>
      </div>
    </WidgetStage>
  );
}

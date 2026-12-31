import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function AratiFlameWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [rounds, setRounds] = useWidgetDraft<number>(def.id, 0);
  const ratio = Math.min(1, rounds / 3);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {rounds} / 3 rounds
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ rounds });
            }}
            label="Offer the flame"
          />
        </>
      }
    >
      <div className="space-y-4">
        <div className="relative grid place-items-center py-4">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.26),transparent_65%)] blur-2xl"
            animate={reduceMotion ? undefined : { opacity: [0.6, 1, 0.6], scale: [0.94, 1.05, 0.94] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="relative h-24 w-10 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at 50% 75%, rgba(251,191,36,0.95), rgba(251,146,60,0.7) 45%, transparent 75%)",
              filter: "blur(1px)",
            }}
            animate={reduceMotion ? undefined : { scaleY: [1, 1.12, 0.96, 1], scaleX: [1, 0.94, 1.04, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="relative h-20 w-1 rounded-full bg-gradient-to-t from-amber-900/60 to-amber-200/30" />
        </div>
        <div className="flex justify-center gap-2" aria-hidden>
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={cn(
                "h-2 w-2 rounded-full transition-all duration-300",
                dot < rounds ? "bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]" : "bg-border/50",
              )}
            />
          ))}
        </div>
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              hapticStep();
              setRounds((prev) => Math.min(3, prev + 1));
            }}
            disabled={rounds >= 3}
            className="rounded-full border border-primary/40 bg-primary/10 px-5 py-2 text-sm text-primary transition-all duration-200 hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95 disabled:opacity-60"
          >
            {rounds >= 3 ? "Three rounds offered" : "Offer a round"}
          </button>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-border/25"
          role="progressbar"
          aria-label="Arati rounds"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={rounds}
        >
          <div
            className="h-full rounded-full bg-primary/80 transition-all duration-300 ease-out"
            style={{ width: `${ratio * 100}%`, boxShadow: "0 0 12px hsl(var(--primary)/0.5)" }}
          />
        </div>
      </div>
    </WidgetStage>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const LABELS = ["Planning", "Remembering", "Worrying", "Judging", "Imagining", "Comparing", "Nothing"] as const;

export function ThoughtLabelerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [label, setLabel] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {label ? `Labeled: ${label}` : "Choose one"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ label });
            }}
            disabled={!label}
            label="Name it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex justify-center py-2">
          <motion.div
            aria-hidden
            className="h-28 w-full max-w-[260px] rounded-full bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--primary)/0.22),transparent_70%)] blur-2xl"
            animate={reduceMotion ? undefined : { opacity: [0.5, 0.9, 0.5], scale: [0.96, 1.04, 0.96] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Thought label">
          {LABELS.map((item) => {
            const active = label === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  hapticStep();
                  setLabel(item);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/25 text-foreground/80 hover:-translate-y-px hover:border-primary/35 hover:text-foreground",
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
                  />
                )}
                {item}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

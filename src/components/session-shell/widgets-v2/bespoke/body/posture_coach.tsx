import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const CHECKS = [
  { id: "crown", label: "Crown lifted", detail: "Length through the back of the neck" },
  { id: "shoulders", label: "Shoulders soft", detail: "Let them slide down the ribs" },
  { id: "jaw", label: "Jaw loose", detail: "Teeth apart, tongue resting" },
  { id: "feet", label: "Feet grounded", detail: "Weight even through the soles" },
  { id: "breath", label: "Breath easy", detail: "No holding, no forcing" },
] as const;

export function PostureCoachWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [checks, setChecks] = useWidgetDraft<Record<string, boolean>>(def.id, {});
  const done = CHECKS.filter((item) => checks[item.id]).length;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {done} / {CHECKS.length} settled
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ settled: CHECKS.filter((item) => checks[item.id]).map((item) => item.id) });
            }}
            disabled={done === 0}
            label="Settle the posture"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center py-2">
          <motion.div
            aria-hidden
            className="relative grid h-28 w-10 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(ellipse_at_50%_30%,hsl(var(--primary)/0.32),transparent_72%)]"
            animate={reduceMotion ? undefined : { y: [-2, 2, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="h-16 w-px bg-gradient-to-b from-primary/70 via-primary/30 to-transparent" />
          </motion.div>
        </div>
        <div className="space-y-2" role="group" aria-label="Posture checks">
          {CHECKS.map((item) => {
            const on = Boolean(checks[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                }}
                aria-pressed={on}
                className={cn(
                  "group flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.99]",
                  on
                    ? "border-primary/45 bg-primary/[0.08] shadow-[inset_0_1px_0_hsl(0_0%_100%/0.04),0_12px_30px_-24px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border text-[10px] transition-all duration-200",
                    on
                      ? "border-primary/70 bg-primary/20 text-primary shadow-[0_0_12px_-2px_hsl(var(--primary)/0.8)]"
                      : "border-border/50 text-transparent group-hover:border-primary/50",
                  )}
                >
                  ✓
                </span>
                <span className="flex-1">
                  <span className={cn("block text-sm leading-relaxed", on ? "text-foreground" : "text-foreground/80")}>{item.label}</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.detail}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

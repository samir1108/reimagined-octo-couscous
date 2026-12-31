import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const STEPS = [
  { title: "One slow inhale", cue: "In through the nose, easy and full." },
  { title: "One long, unhurried exhale", cue: "Out through the mouth, all the way down." },
  { title: "Repeat five times", cue: "Five rounds, no goal. Stop sooner if you need." },
] as const;

export function SighResetWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const step = STEPS[Math.max(0, Math.min(STEPS.length - 1, index))];
  const last = index >= STEPS.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={index}
        total={STEPS.length}
        back={{
          onClick: () => {
            hapticStep();
            setIndex((value) => Math.max(0, value - 1));
          },
          disabled: index === 0,
        }}
        next={{
          label: last ? "Seal the reset" : "Continue",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ steps: STEPS.length });
            } else {
              hapticStep();
              setIndex((value) => value + 1);
            }
          },
        }}
      >
        <div className="space-y-4">
          <div className="relative grid place-items-center py-4">
            <motion.span
              aria-hidden
              className="pointer-events-none absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [0.94, 1.06, 0.94] }}
              transition={{ duration: index === 1 ? 5 : 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative grid h-32 w-32 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.4),transparent_72%)]"
              animate={reduceMotion ? undefined : { scale: index === 0 ? [1, 1.14, 1] : index === 1 ? [1.12, 0.86, 1.12] : [1, 1.05, 1] }}
              transition={{ duration: index === 1 ? 5 : 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{step.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

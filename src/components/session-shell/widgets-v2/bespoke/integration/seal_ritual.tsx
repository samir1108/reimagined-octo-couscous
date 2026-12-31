import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const STEPS = [
  { title: "Hand on heart", cue: "Feel the palm meet the chest. Nothing to fix." },
  { title: "One slow bow", cue: "Bow to the part of you that showed up." },
  { title: "Done", cue: "The sitting is complete. Carry one line with you." },
] as const;

export function SealRitualWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const safe = Math.max(0, Math.min(STEPS.length - 1, index));
  const item = STEPS[safe];
  const last = safe === STEPS.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safe}
        total={STEPS.length}
        label={`Seal · ${safe + 1} of ${STEPS.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Seal" : "Continue",
          onClick: () => {
            if (last) {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ steps: STEPS.length });
            } else {
              hapticStep();
              setIndex(safe + 1);
            }
          },
        }}
      >
        <div className="space-y-4 text-center">
          <div className="flex justify-center py-1">
            <motion.div
              aria-hidden
              className="relative grid h-24 w-24 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_38%_32%,hsl(var(--primary)/0.35),transparent_70%)]"
              animate={reduceMotion ? undefined : { scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.8)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5">
            <p className="font-display text-xl tracking-tight text-foreground">{item.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

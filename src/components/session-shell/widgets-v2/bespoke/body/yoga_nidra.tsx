import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const STAGES = [
  { label: "Settling in", detail: "Few breaths. Let the room drop.", minutes: 1 },
  { label: "The heavy body", detail: "Jaw, shoulders, chest. Let the looseness land.", minutes: 2 },
  { label: "Awareness flowing", detail: "Move attention from crown to feet.", minutes: 3 },
  { label: "Light release", detail: "One stretch. Return to the room.", minutes: 1 },
] as const;

export function YogaNidraWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useWidgetDraft<number>(def.id, 0);
  const safe = Math.max(0, Math.min(STAGES.length - 1, stage));
  const current = STAGES[safe];
  const last = safe === STAGES.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safe}
        total={STAGES.length}
        label={`Stage ${safe + 1} of ${STAGES.length} · ${current.minutes} min`}
        back={{
          onClick: () => {
            hapticStep();
            setStage(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Finish the rest" : "Next stage",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ stages: STAGES.length });
            } else {
              hapticStep();
              setStage(safe + 1);
            }
          },
        }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center py-1">
            <motion.div
              aria-hidden
              className="relative grid h-36 w-36 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_40%_35%,hsl(var(--primary)/0.32),transparent_70%)] shadow-[0_24px_60px_-30px_hsl(var(--primary)/0.9)]"
              animate={reduceMotion ? undefined : { scale: [1, 1.05, 1], opacity: [0.9, 1, 0.9] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="pointer-events-none absolute inset-4 rounded-full border border-white/[0.07]" />
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.8)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{current.label}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{current.detail}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

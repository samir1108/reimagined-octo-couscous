import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const STEPS = [
  { title: "Light the lamp", cue: "One small flame. Let the room grow quiet." },
  { title: "Offer flowers", cue: "Something beautiful, placed with care." },
  { title: "Offer incense", cue: "Let the breath carry the wish." },
  { title: "Bow", cue: "One bow to what is greater than the self." },
  { title: "Close", cue: "Sit a moment before rising." },
] as const;

export function PujaStepsWidget({ def, emit }: WidgetProps) {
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
        label={`Puja · step ${safe + 1} of ${STEPS.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Close the puja" : "Continue",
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
        <div className="space-y-4">
          <div className="relative grid place-items-center py-4">
            <motion.span
              aria-hidden
              className="pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.20),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [0.94, 1.05, 0.94] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative grid h-28 w-28 place-items-center rounded-full border border-amber-200/20 bg-[radial-gradient(circle_at_50%_60%,rgba(251,191,36,0.42),transparent_70%)]"
              animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-2 rounded-full bg-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.9)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{item.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

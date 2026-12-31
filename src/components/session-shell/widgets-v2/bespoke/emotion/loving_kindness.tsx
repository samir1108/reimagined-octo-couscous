import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const PHRASES = [
  { phrase: "May you be safe.", cue: "Start with yourself." },
  { phrase: "May you be well.", cue: "Let the words land, not just pass." },
  { phrase: "May you be at ease.", cue: "Soften the jaw and shoulders." },
  { phrase: "May you be free.", cue: "Offer it to someone you find difficult." },
] as const;

export function LovingKindnessWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const safe = Math.max(0, Math.min(PHRASES.length - 1, index));
  const item = PHRASES[safe];
  const last = safe === PHRASES.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safe}
        total={PHRASES.length}
        label={`Phrase ${safe + 1} of ${PHRASES.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Close the practice" : "Next phrase",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ phrases: PHRASES.length });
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
              className="pointer-events-none absolute h-44 w-44 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.24),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55], scale: [0.94, 1.06, 0.94] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative grid h-28 w-28 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.38),transparent_72%)]"
              animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.9)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-6 text-center">
            <p className="font-serif text-2xl leading-relaxed text-foreground/95">{item.phrase}</p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">{item.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

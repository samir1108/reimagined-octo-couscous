import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const DECK = [
  "What you are seeking is already looking for you.",
  "The obstacle is the instruction.",
  "Let the next step be small enough to take.",
  "What you avoid, you carry.",
  "Attention is the only offering needed.",
  "The room you are in is the practice.",
] as const;

export function InsightDeckWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [card, setCard] = useWidgetDraft<string | null>(def.id, null);

  const draw = () => {
    hapticStep();
    const next = DECK[Math.floor(Math.random() * DECK.length)];
    setCard(next);
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button variant="ghost" onClick={draw} className="rounded-full text-muted-foreground">
            {card ? "Draw again" : "Draw a card"}
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ card });
            }}
            disabled={!card}
            label="Keep the card"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid min-h-[190px] place-items-center overflow-hidden rounded-[28px] border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-5 py-7 text-center shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06)]">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          {card ? (
            <motion.p
              key={card}
              initial={reduceMotion ? undefined : { opacity: 0, y: 8, rotate: -1 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative font-serif text-xl leading-relaxed text-foreground/95"
            >
              {card}
            </motion.p>
          ) : (
            <div className="relative space-y-2">
              <div aria-hidden className="mx-auto h-16 w-11 rounded-xl border border-primary/30 bg-[radial-gradient(circle_at_50%_35%,hsl(var(--primary)/0.35),transparent_70%)] shadow-[0_12px_28px_-14px_hsl(var(--primary)/0.8)]" />
              <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground/70">one card, face down</p>
            </div>
          )}
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">Take what lands. Leave the rest.</p>
      </div>
    </WidgetStage>
  );
}

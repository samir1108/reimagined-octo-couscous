import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function FlashcardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useWidgetDraft<boolean | null>(def.id, null);

  const reveal = () => {
    hapticStep();
    setRevealed(true);
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              setRevealed(false);
              setKnown(null);
            }}
            className="rounded-full text-muted-foreground"
            disabled={!revealed}
          >
            Flip again
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ known: Boolean(known) });
            }}
            disabled={known === null}
            label="Seal the card"
          />
        </>
      }
    >
      <div className="space-y-3">
        <motion.div
          key={revealed ? "back" : "front"}
          initial={reduceMotion ? undefined : { opacity: 0, rotateX: -8 }}
          animate={reduceMotion ? undefined : { opacity: 1, rotateX: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative grid min-h-[200px] place-items-center overflow-hidden rounded-[28px] border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-5 py-6 text-center"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.16),transparent_70%)] blur-2xl"
          />
          {revealed ? (
            <div className="relative space-y-2">
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">The turn</p>
              <p className="font-serif text-xl leading-relaxed text-foreground/95">{def.description}</p>
              <p className="text-[11px] text-muted-foreground">Let it sit. Then mark honestly.</p>
            </div>
          ) : (
            <div className="relative space-y-2">
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">{def.name}</p>
              <p className="font-display text-2xl leading-relaxed text-foreground/95">{def.description}</p>
              <Button variant="ghost" onClick={reveal} className="mt-2 rounded-full">
                Reveal the turn
              </Button>
            </div>
          )}
        </motion.div>
        {revealed ? (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Did you know it">
            {[
              { value: true, label: "Got it" },
              { value: false, label: "Again next time" },
            ].map((option) => {
              const active = known === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => {
                    hapticStep();
                    setKnown(option.value);
                  }}
                  aria-pressed={active}
                  className={`rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97] ${
                    active
                      ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                      : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </WidgetStage>
  );
}

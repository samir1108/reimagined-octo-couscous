import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";
import { SectionLabel } from "../../primitives";

const BODY = ["Jaw", "Chest", "Fists", "Stomach", "Shoulders"] as const;
const NEEDS = ["Safety", "Respect", "Space", "Recognition"] as const;

export function AngerReleaseWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ step: number; region: string | null; need: string | null }>(def.id, {
    step: 0,
    region: null,
    need: null,
  });
  const step = Math.max(0, Math.min(2, draft.step));
  const canNext = step === 0 ? Boolean(draft.region) : step === 1 ? Boolean(draft.need) : true;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={3}
        label={step === 0 ? "Where is it?" : step === 1 ? "What does it want?" : "Let it move"}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: step === 0,
        }}
        next={{
          label: step === 2 ? "Release it" : "Continue",
          disabled: !canNext,
          onClick: () => {
            if (step === 2) {
              clearWidgetDraft(def.id);
              session.complete({ region: draft.region, need: draft.need });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: prev.step + 1 }));
            }
          },
        }}
      >
        {step === 0 ? (
          <div className="space-y-3">
            <SectionLabel>Anger lives in the body</SectionLabel>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Anger in the body">
              {BODY.map((region) => {
                const active = draft.region === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => {
                      hapticStep();
                      setDraft((prev) => ({ ...prev, region }));
                    }}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                      active
                        ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                        : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                    )}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        {step === 1 ? (
          <div className="space-y-3">
            <SectionLabel>Under the anger is a need</SectionLabel>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Need">
              {NEEDS.map((need) => {
                const active = draft.need === need;
                return (
                  <button
                    key={need}
                    type="button"
                    onClick={() => {
                      hapticStep();
                      setDraft((prev) => ({ ...prev, need }));
                    }}
                    aria-pressed={active}
                    className={cn(
                      "rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                      active
                        ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                        : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                    )}
                  >
                    {need}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
        {step === 2 ? (
          <div className="flex flex-col items-center gap-3 py-3">
            <motion.div
              aria-hidden
              className="relative grid h-36 w-36 place-items-center rounded-full border border-rose-200/20 bg-[radial-gradient(circle_at_50%_45%,rgba(244,114,182,0.35),transparent_70%)]"
              animate={reduceMotion ? undefined : { scale: [0.94, 1.08, 0.94], opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-2 rounded-full bg-rose-200 shadow-[0_0_20px_rgba(244,114,182,0.8)]" />
            </motion.div>
            <p className="text-center text-sm leading-relaxed text-muted-foreground">
              Breathe out longer than you breathe in. Let the charge move through {draft.region?.toLowerCase() ?? "the body"}.
            </p>
          </div>
        ) : null}
      </WidgetStep>
    </WidgetStage>
  );
}

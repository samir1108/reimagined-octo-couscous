import { motion, useReducedMotion } from "framer-motion";
import { TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

export function GriefRitualWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ step: number; loss: string; carry: string }>(def.id, { step: 0, loss: "", carry: "" });
  const step = Math.max(0, Math.min(2, draft.step));
  const canNext = step === 0 ? draft.loss.trim().length > 0 : step === 1 ? draft.carry.trim().length > 0 : true;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={3}
        label={step === 0 ? "Name the loss" : step === 1 ? "What do you carry?" : "Light a candle"}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: step === 0,
        }}
        next={{
          label: step === 2 ? "Seal the ritual" : "Continue",
          disabled: !canNext,
          onClick: () => {
            if (step === 2) {
              clearWidgetDraft(def.id);
              session.complete({ loss: draft.loss.trim(), carry: draft.carry.trim() });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: prev.step + 1 }));
            }
          },
        }}
      >
        {step === 0 ? (
          <div className="space-y-3">
            <p className="text-sm italic leading-relaxed text-muted-foreground">Say it plainly. No need to make it sound better.</p>
            <TextField
              value={draft.loss}
              onChange={(loss) => setDraft((prev) => ({ ...prev, loss }))}
              placeholder="The loss, in your own words"
              label="The loss"
            />
          </div>
        ) : null}
        {step === 1 ? (
          <div className="space-y-3">
            <p className="text-sm italic leading-relaxed text-muted-foreground">Not everything. One thing you can put down today.</p>
            <TextField
              value={draft.carry}
              onChange={(carry) => setDraft((prev) => ({ ...prev, carry }))}
              placeholder="What you carry"
              label="What you carry"
            />
          </div>
        ) : null}
        {step === 2 ? (
          <div className="flex flex-col items-center gap-3 py-3">
            <motion.div
              aria-hidden
              className="relative grid h-36 w-36 place-items-center"
              animate={reduceMotion ? undefined : { opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.26),transparent_64%)] blur-2xl" />
              <span className="relative h-16 w-1 rounded-full bg-gradient-to-t from-primary/20 to-primary/80" />
              <span className="absolute top-7 h-4 w-4 rounded-full bg-primary shadow-[0_0_24px_hsl(var(--primary)/0.9)]" />
            </motion.div>
            <p className="text-center text-sm leading-relaxed text-muted-foreground">
              Keep the candle lit for a moment. Then carry {draft.carry.trim() || "one thing"} gently.
            </p>
          </div>
        ) : null}
      </WidgetStep>
    </WidgetStage>
  );
}

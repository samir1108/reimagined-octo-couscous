import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const STRETCHES = [
  { name: "Neck release", cue: "Ear toward the shoulder. Breathe into the side." },
  { name: "Shoulder cross", cue: "Arm across the chest. Let the shoulder drop." },
  { name: "Side bend", cue: "Reach up and over. Keep both feet grounded." },
  { name: "Hamstring fold", cue: "Hinge forward, knees soft. Stop at the edge." },
  { name: "Hip opener", cue: "Shift weight gently. No forcing." },
] as const;

export function StretchSequenceWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const safe = Math.max(0, Math.min(STRETCHES.length - 1, index));
  const stretch = STRETCHES[safe];
  const last = safe === STRETCHES.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safe}
        total={STRETCHES.length}
        label={`Stretch ${safe + 1} of ${STRETCHES.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Finish the stretch" : "Next stretch",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ stretches: STRETCHES.length });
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
              className="pointer-events-none absolute h-36 w-44 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55], scaleX: [0.92, 1.06, 0.92] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative h-24 w-24 rounded-full border border-primary/25 bg-[radial-gradient(circle_at_38%_30%,hsl(var(--primary)/0.36),transparent_72%)]"
              animate={reduceMotion ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="absolute inset-6 rounded-full border border-white/[0.08]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{stretch.name}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{stretch.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

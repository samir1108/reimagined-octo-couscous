import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const POSES = [
  { name: "Mountain", cue: "Stand tall. Let the arms hang." },
  { name: "Cat–Cow", cue: "Round and arch with the breath." },
  { name: "Forward Fold", cue: "Fold from the hips, knees soft." },
  { name: "Low Lunge", cue: "Step back. Let the hips sink." },
  { name: "Child's Pose", cue: "Knees wide. Forehead down." },
] as const;

export function AsanaFlowWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const safe = Math.max(0, Math.min(POSES.length - 1, index));
  const pose = POSES[safe];
  const last = safe === POSES.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safe}
        total={POSES.length}
        label={`Pose ${safe + 1} of ${POSES.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safe - 1));
          },
          disabled: safe === 0,
        }}
        next={{
          label: last ? "Close the flow" : "Next pose",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ poses: POSES.length });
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
              className="pointer-events-none absolute h-40 w-44 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.5, 0.95, 0.5], scaleX: [0.94, 1.04, 0.94] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative grid h-28 w-24 place-items-center rounded-[2rem] border border-primary/25 bg-[radial-gradient(circle_at_40%_30%,hsl(var(--primary)/0.36),transparent_72%)]"
              animate={reduceMotion ? undefined : { rotate: [-3, 3, -3], y: [0, -4, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-14 w-1 rounded-full bg-gradient-to-b from-primary/80 to-transparent" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{pose.name}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{pose.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

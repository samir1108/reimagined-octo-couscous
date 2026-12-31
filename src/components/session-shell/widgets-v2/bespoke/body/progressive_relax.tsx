import { motion, useReducedMotion } from "framer-motion";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticStep } from "../../kit/feedback";

const GROUPS = [
  { label: "Feet & calves", cue: "Curl the toes, hold, let go." },
  { label: "Thighs & hips", cue: "Tighten the legs, then release." },
  { label: "Belly", cue: "Brace softly, then soften." },
  { label: "Chest & shoulders", cue: "Lift the shoulders, drop them." },
  { label: "Arms & hands", cue: "Make fists, then open." },
  { label: "Jaw & face", cue: "Scrunch the face, then smooth." },
] as const;

export function ProgressiveRelaxWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useWidgetDraft<number>(def.id, 0);
  const safeIndex = Math.max(0, Math.min(GROUPS.length - 1, index));
  const group = GROUPS[safeIndex];
  const last = safeIndex === GROUPS.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={safeIndex}
        total={GROUPS.length}
        label={`Group ${safeIndex + 1} of ${GROUPS.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setIndex(Math.max(0, safeIndex - 1));
          },
          disabled: safeIndex === 0,
        }}
        next={{
          label: last ? "Seal the release" : "Next group",
          onClick: () => {
            if (last) {
              clearWidgetDraft(def.id);
              session.complete({ groups: GROUPS.length });
            } else {
              hapticStep();
              setIndex(safeIndex + 1);
            }
          },
        }}
      >
        <div className="space-y-4">
          <div className="relative grid place-items-center py-4">
            <motion.span
              aria-hidden
              className="pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.5, 0.95, 0.5], scale: [0.94, 1.06, 0.94] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="relative grid h-28 w-28 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.36),transparent_72%)]"
              animate={reduceMotion ? undefined : { scale: [1.08, 0.9, 1.08] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
            </motion.div>
          </div>
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-display text-xl tracking-tight text-foreground">{group.label}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{group.cue}</p>
          </div>
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

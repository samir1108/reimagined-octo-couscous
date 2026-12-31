import { motion, useReducedMotion } from "framer-motion";
import { TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const LINES = ["Be still.", "Name what is true.", "Let it be enough.", "Carry one line out."] as const;

export function ScriptureReaderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ index: number; note: string }>(def.id, { index: 0, note: "" });
  const index = Math.max(0, Math.min(LINES.length - 1, draft.index));
  const last = index === LINES.length - 1;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={index}
        total={LINES.length}
        label={`Reading · line ${index + 1} of ${LINES.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, index: Math.max(0, prev.index - 1) }));
          },
          disabled: index === 0,
        }}
        next={{
          label: last ? "Seal the reading" : "Continue",
          onClick: () => {
            if (last) {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ line: LINES[index], note: draft.note.trim() });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, index: prev.index + 1 }));
            }
          },
        }}
      >
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-7 text-center">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-10 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.16),transparent_70%)] blur-2xl"
            />
            <motion.p
              key={index}
              initial={reduceMotion ? undefined : { opacity: 0, y: 8 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative font-serif text-2xl leading-relaxed text-foreground/95"
            >
              {LINES[index]}
            </motion.p>
          </div>
          {last ? (
            <TextArea
              value={draft.note}
              onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
              minHeight={72}
              placeholder="The one line you carry out (optional)"
              label="Carried line"
            />
          ) : null}
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

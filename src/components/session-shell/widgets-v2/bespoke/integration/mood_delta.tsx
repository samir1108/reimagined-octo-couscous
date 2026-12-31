import { motion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function MoodDeltaWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ before: number | null; after: number | null }>(def.id, {
    before: null,
    after: null,
  });
  const delta = draft.before !== null && draft.after !== null ? draft.after - draft.before : null;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {delta === null ? "before → after" : `shift ${delta > 0 ? `+${delta}` : delta}`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ before: draft.before, after: draft.after, delta });
            }}
            disabled={draft.before === null || draft.after === null}
            label="Record the shift"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/25 p-3">
          <SectionLabel>Before</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.before} onChange={(before) => setDraft((prev) => ({ ...prev, before }))} low="heavy" high="light" />
          </div>
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/25 p-3">
          <SectionLabel>After</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.after} onChange={(after) => setDraft((prev) => ({ ...prev, after }))} low="heavy" high="light" />
          </div>
        </div>
        {delta !== null ? (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] tabular-nums text-primary/90"
          >
            <span aria-hidden>{delta === 0 ? "•" : delta > 0 ? "↑" : "↓"}</span>
            Shift of {delta > 0 ? `+${delta}` : delta}
          </motion.p>
        ) : null}
      </div>
    </WidgetStage>
  );
}

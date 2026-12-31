import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { SectionLabel } from "../../primitives";

export function DyadPromptWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ mine: string; theirs: string }>(def.id, { mine: "", theirs: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.mine.trim() || draft.theirs.trim() ? "two sides, one room" : "pass the floor"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mine: draft.mine.trim(), theirs: draft.theirs.trim() });
            }}
            disabled={!draft.mine.trim() && !draft.theirs.trim()}
            label="Close the dyad"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
          <div className="relative flex items-center gap-6" aria-hidden>
            <motion.span
              className="h-8 w-8 rounded-full border border-sky-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(125,211,252,0.45),transparent_70%)]"
              animate={reduceMotion ? undefined : { y: [-2, 2, -2] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="h-px w-8 bg-primary/30" />
            <motion.span
              className="h-8 w-8 rounded-full border border-rose-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(244,114,182,0.45),transparent_70%)]"
              animate={reduceMotion ? undefined : { y: [2, -2, 2] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <p className="mt-2 font-serif text-lg leading-relaxed text-foreground/95">{def.description}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-3xl border border-sky-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(125,211,252,0.08),transparent_70%)] p-3">
            <SectionLabel>My share</SectionLabel>
            <TextArea
              value={draft.mine}
              onChange={(mine) => setDraft((prev) => ({ ...prev, mine }))}
              minHeight={112}
              placeholder="What is true for me?"
              label="My share"
            />
          </div>
          <div className="space-y-1.5 rounded-3xl border border-rose-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(244,114,182,0.08),transparent_70%)] p-3">
            <SectionLabel>Their share</SectionLabel>
            <TextArea
              value={draft.theirs}
              onChange={(theirs) => setDraft((prev) => ({ ...prev, theirs }))}
              minHeight={112}
              placeholder="What I heard them say?"
              label="Their share"
            />
          </div>
        </div>
      </div>
    </WidgetStage>
  );
}

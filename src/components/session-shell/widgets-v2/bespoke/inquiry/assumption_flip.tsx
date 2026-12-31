import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function AssumptionFlipWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ assumption: string; flip: string }>(def.id, { assumption: "", flip: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.flip.trim() ? "flipped" : "name the assumption"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ assumption: draft.assumption.trim(), flip: draft.flip.trim() });
            }}
            disabled={!draft.assumption.trim() || !draft.flip.trim()}
            label="Hold the flip"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">The assumption</p>
          <TextField
            value={draft.assumption}
            onChange={(assumption) => setDraft((prev) => ({ ...prev, assumption }))}
            placeholder="What are you taking for granted?"
            label="Assumption"
          />
        </div>
        <div aria-hidden className="flex justify-center text-[11px] text-primary/70">
          ↓
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">If the opposite were true</p>
          <TextArea
            value={draft.flip}
            onChange={(flip) => setDraft((prev) => ({ ...prev, flip }))}
            minHeight={90}
            placeholder="What would open up?"
            label="Flip"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

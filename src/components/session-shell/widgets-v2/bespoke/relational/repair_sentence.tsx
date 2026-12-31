import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function RepairSentenceWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ when: string; feel: string; need: string }>(def.id, { when: "", feel: "", need: "" });
  const ready = draft.when.trim() && draft.feel.trim() && draft.need.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ready ? "a repair sentence" : "fill the three parts"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ when: draft.when.trim(), feel: draft.feel.trim(), need: draft.need.trim() });
            }}
            disabled={!ready}
            label="Offer the repair"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">When</p>
          <TextField value={draft.when} onChange={(when) => setDraft((prev) => ({ ...prev, when }))} placeholder="When this happened…" label="When" />
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">I feel</p>
          <TextField value={draft.feel} onChange={(feel) => setDraft((prev) => ({ ...prev, feel }))} placeholder="I felt…" label="I feel" />
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">I need</p>
          <TextField value={draft.need} onChange={(need) => setDraft((prev) => ({ ...prev, need }))} placeholder="What I need is…" label="I need" />
        </div>
        {ready ? (
          <p className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[12px] italic leading-relaxed text-foreground/85">
            “When {draft.when.trim()}, I feel {draft.feel.trim()}. I need {draft.need.trim()}.”
          </p>
        ) : null}
      </div>
    </WidgetStage>
  );
}

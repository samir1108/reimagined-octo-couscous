import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function ReframeBuilderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ thought: string; reframe: string }>(def.id, { thought: "", reframe: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.reframe.trim() ? "a truer frame" : "start with the thought"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ thought: draft.thought.trim(), reframe: draft.reframe.trim() });
            }}
            disabled={!draft.thought.trim() || !draft.reframe.trim()}
            label="Try the reframe"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">The thought</p>
          <TextField
            value={draft.thought}
            onChange={(thought) => setDraft((prev) => ({ ...prev, thought }))}
            placeholder="What the mind keeps saying"
            label="Thought"
          />
        </div>
        <div aria-hidden className="flex justify-center text-[11px] text-primary/70">
          ↓
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">A truer frame</p>
          <TextArea
            value={draft.reframe}
            onChange={(reframe) => setDraft((prev) => ({ ...prev, reframe }))}
            minHeight={100}
            placeholder="Not a positive spin — just what is actually true."
            label="Reframe"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

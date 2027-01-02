import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function MeaningProbeWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ first: string; second: string; third: string }>(def.id, {
    first: "",
    second: "",
    third: "",
  });
  const ready = draft.first.trim() && draft.second.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.third.trim() ? "the root answer" : "keep asking"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ first: draft.first.trim(), second: draft.second.trim(), third: draft.third.trim() });
            }}
            disabled={!ready}
            label="Stay with the question"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">What matters here?</p>
          <TextField value={draft.first} onChange={(first) => setDraft((prev) => ({ ...prev, first }))} placeholder="Name it plainly" label="What matters" />
        </div>
        <div aria-hidden className="flex justify-center text-[11px] text-primary/70">
          ↓
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">Why does it matter?</p>
          <TextField value={draft.second} onChange={(second) => setDraft((prev) => ({ ...prev, second }))} placeholder="Ask once more" label="Why it matters" />
        </div>
        <div aria-hidden className="flex justify-center text-[11px] text-primary/70">
          ↓
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">And underneath that?</p>
          <TextField value={draft.third} onChange={(third) => setDraft((prev) => ({ ...prev, third }))} placeholder="What is left when the answers run out" label="Underneath" />
        </div>
      </div>
    </WidgetStage>
  );
}

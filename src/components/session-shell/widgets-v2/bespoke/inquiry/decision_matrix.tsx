import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function DecisionMatrixWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ a: string; b: string; leaning: number | null }>(def.id, {
    a: "",
    b: "",
    leaning: null,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.leaning === null ? "which way?" : `${draft.leaning} / 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ a: draft.a.trim(), b: draft.b.trim(), leaning: draft.leaning });
            }}
            disabled={!draft.a.trim() || !draft.b.trim() || draft.leaning === null}
            label="See the lean"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
            <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">Option A</p>
            <TextField value={draft.a} onChange={(a) => setDraft((prev) => ({ ...prev, a }))} placeholder="First path" label="Option A" />
          </div>
          <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
            <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">Option B</p>
            <TextField value={draft.b} onChange={(b) => setDraft((prev) => ({ ...prev, b }))} placeholder="Second path" label="Option B" />
          </div>
        </div>
        <SectionLabel>Which way does the body lean?</SectionLabel>
        <ScaleRow value={draft.leaning} onChange={(leaning) => setDraft((prev) => ({ ...prev, leaning }))} low="A" high="B" />
      </div>
    </WidgetStage>
  );
}

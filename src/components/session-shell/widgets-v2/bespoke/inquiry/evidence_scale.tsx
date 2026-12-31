import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function EvidenceScaleWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ belief: string; support: number | null; against: number | null }>(def.id, {
    belief: "",
    support: null,
    against: null,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.support !== null && draft.against !== null ? `${draft.support} for · ${draft.against} against` : "weigh both sides"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ belief: draft.belief.trim(), support: draft.support, against: draft.against });
            }}
            disabled={!draft.belief.trim() || draft.support === null || draft.against === null}
            label="Weigh it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <TextField
          value={draft.belief}
          onChange={(belief) => setDraft((prev) => ({ ...prev, belief }))}
          placeholder="The belief on trial"
          label="Belief"
        />
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <SectionLabel>Evidence for it</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.support} onChange={(support) => setDraft((prev) => ({ ...prev, support }))} low="none" high="solid" />
          </div>
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <SectionLabel>Evidence against it</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.against} onChange={(against) => setDraft((prev) => ({ ...prev, against }))} low="none" high="solid" />
          </div>
        </div>
      </div>
    </WidgetStage>
  );
}

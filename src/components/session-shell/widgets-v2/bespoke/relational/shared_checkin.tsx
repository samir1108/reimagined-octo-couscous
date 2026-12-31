import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function SharedCheckinWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ me: number | null; us: number | null; note: string }>(def.id, {
    me: null,
    us: null,
    note: "",
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.me !== null && draft.us !== null ? `me ${draft.me} · us ${draft.us}` : "two readings"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ me: draft.me, us: draft.us, note: draft.note.trim() });
            }}
            disabled={draft.me === null || draft.us === null}
            label="Share the check-in"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <SectionLabel>How I am</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.me} onChange={(me) => setDraft((prev) => ({ ...prev, me }))} low="closed" high="open" />
          </div>
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <SectionLabel>How we are</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.us} onChange={(us) => setDraft((prev) => ({ ...prev, us }))} low="distant" high="close" />
          </div>
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="One thing you want them to know (optional)"
          label="Check-in note"
        />
      </div>
    </WidgetStage>
  );
}

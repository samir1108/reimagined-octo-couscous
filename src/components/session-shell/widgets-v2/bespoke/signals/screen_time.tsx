import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function ScreenTimeWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ hours: number | null; note: string }>(def.id, { hours: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.hours === null ? "hours today" : `${draft.hours} h`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hours: draft.hours, note: draft.note.trim() });
            }}
            disabled={draft.hours === null}
            label="Log the screen time"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-4">
          <SectionLabel>Screen time today</SectionLabel>
          <div className="mt-2">
            <ScaleRow value={draft.hours} onChange={(hours) => setDraft((prev) => ({ ...prev, hours }))} low="0 h" high="10+ h" />
          </div>
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="What pulled you in most? (optional)"
          label="Screen time note"
        />
      </div>
    </WidgetStage>
  );
}

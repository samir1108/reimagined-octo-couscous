import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function ProjectionCheckWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ text: string; projection: number | null }>(def.id, { text: "", projection: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.projection === null ? "Check the lens" : `${draft.projection} / 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: draft.text.trim(), projection: draft.projection });
            }}
            disabled={!draft.text.trim() || draft.projection === null}
            label="Record the check"
          />
        </>
      }
    >
      <div className="space-y-3">
        <TextField
          value={draft.text}
          onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
          placeholder="The thought that has you sure"
          label="Projection thought"
        />
        <SectionLabel>How much is about them?</SectionLabel>
        <ScaleRow
          value={draft.projection}
          onChange={(projection) => setDraft((prev) => ({ ...prev, projection }))}
          low="all mine"
          high="all theirs"
        />
        <p className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
          Not to blame or forgive — just to place it accurately.
        </p>
      </div>
    </WidgetStage>
  );
}

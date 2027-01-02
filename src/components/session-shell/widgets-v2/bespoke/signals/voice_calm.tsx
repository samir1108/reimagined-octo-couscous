import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function VoiceCalmWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ calm: number | null; note: string }>(def.id, { calm: null, note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.calm === null ? "how calm does it sound?" : `${draft.calm} / 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ calm: draft.calm, note: draft.note.trim() });
            }}
            disabled={draft.calm === null}
            label="Record the voice"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] px-4 py-6">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-2xl"
          />
          <p className="relative font-display text-6xl font-light tabular-nums leading-none tracking-tight text-primary">
            {draft.calm === null ? "—" : draft.calm}
          </p>
          <p className="relative mt-2 text-[11px] uppercase tracking-[0.26em] text-muted-foreground">voice calm</p>
        </div>
        <SectionLabel>Say a sentence aloud. How does it land?</SectionLabel>
        <ScaleRow value={draft.calm} onChange={(calm) => setDraft((prev) => ({ ...prev, calm }))} low="tight" high="open" />
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="What did you notice? (optional)"
          label="Voice note"
        />
      </div>
    </WidgetStage>
  );
}

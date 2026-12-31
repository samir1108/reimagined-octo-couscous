import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function FearLadderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ rung: number | null; next: string }>(def.id, { rung: null, next: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.rung === null ? "Find the rung" : `rung ${draft.rung} of 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ rung: draft.rung, next: draft.next.trim() });
            }}
            disabled={draft.rung === null}
            label="Climb one rung"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>How strong is the fear?</SectionLabel>
        <ScaleRow value={draft.rung} onChange={(rung) => setDraft((prev) => ({ ...prev, rung }))} low="mild" high="paralysing" />
        <div className="relative flex h-24 items-end justify-center gap-1.5" aria-hidden>
          {Array.from({ length: 10 }, (_, index) => {
            const on = draft.rung !== null && index < draft.rung;
            return (
              <span
                key={index}
                className={`w-3 rounded-t-md transition-all duration-300 ${on ? "bg-primary/70 shadow-[0_0_10px_hsl(var(--primary)/0.5)]" : "bg-border/40"}`}
                style={{ height: `${(index + 1) * 8}px` }}
              />
            );
          })}
        </div>
        <TextField
          value={draft.next}
          onChange={(next) => setDraft((prev) => ({ ...prev, next }))}
          placeholder="The smallest step above this rung"
          label="Next rung"
        />
      </div>
    </WidgetStage>
  );
}

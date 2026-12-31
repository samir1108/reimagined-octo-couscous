import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function ExposureLadderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ fear: number | null; step: string }>(def.id, { fear: null, step: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.fear === null ? "find the rung" : `rung ${draft.fear} of 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ fear: draft.fear, step: draft.step.trim() });
            }}
            disabled={draft.fear === null}
            label="Climb one rung"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>How much fear does this hold?</SectionLabel>
        <ScaleRow value={draft.fear} onChange={(fear) => setDraft((prev) => ({ ...prev, fear }))} low="easy" high="dread" />
        <div className="relative flex h-28 items-end justify-center gap-1.5" aria-hidden>
          {Array.from({ length: 10 }, (_, index) => {
            const on = draft.fear !== null && index < draft.fear;
            return (
              <span
                key={index}
                className={`w-3 rounded-t-md transition-all duration-300 ${on ? "bg-primary/70 shadow-[0_0_10px_hsl(var(--primary)/0.5)]" : "bg-border/40"}`}
                style={{ height: `${(index + 1) * 9}px` }}
              />
            );
          })}
        </div>
        <TextField
          value={draft.step}
          onChange={(step) => setDraft((prev) => ({ ...prev, step }))}
          placeholder="The smallest step above this rung"
          label="Next step"
        />
        <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
          Never push past what feels safe. Move only at the edge you can leave.
        </p>
      </div>
    </WidgetStage>
  );
}

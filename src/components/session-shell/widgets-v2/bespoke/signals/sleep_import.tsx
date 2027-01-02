import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

export function SleepImportWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ hours: number | null; quality: number | null }>(def.id, {
    hours: null,
    quality: null,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.hours === null ? "last night" : `${draft.hours} h`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hours: draft.hours, quality: draft.quality });
            }}
            disabled={draft.hours === null || draft.quality === null}
            label="Log the sleep"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-28 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_100%,rgba(129,140,248,0.18),transparent_70%)]">
          <span
            aria-hidden
            className="h-14 w-14 rounded-full border border-white/15 bg-[radial-gradient(circle_at_35%_35%,rgba(226,232,240,0.85),rgba(30,41,59,0.7)_70%)]"
          />
        </div>
        <SectionLabel>Hours slept</SectionLabel>
        <ScaleRow value={draft.hours} onChange={(hours) => setDraft((prev) => ({ ...prev, hours }))} low="0 h" high="10 h" />
        <SectionLabel>How restful did it feel?</SectionLabel>
        <ScaleRow value={draft.quality} onChange={(quality) => setDraft((prev) => ({ ...prev, quality }))} low="broken" high="deep" />
      </div>
    </WidgetStage>
  );
}

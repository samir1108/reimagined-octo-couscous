import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { EmotionWheelRadial, ScaleRow, SectionLabel } from "../../primitives";

export function EmotionWheelWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [emotion, setEmotion] = useWidgetDraft<string | null>(def.id, null);
  const [intensity, setIntensity] = useWidgetDraft<number | null>(`${def.id}:intensity`, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {emotion ? `${emotion}${intensity !== null ? ` · ${intensity}` : ""}` : "Name it"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              clearWidgetDraft(`${def.id}:intensity`);
              session.complete({ emotion, intensity });
            }}
            disabled={!emotion || intensity === null}
            label="Let it be named"
          />
        </>
      }
    >
      <div className="space-y-3">
        <EmotionWheelRadial
          value={emotion}
          onChange={(next) => {
            hapticStep();
            setEmotion(next);
          }}
        />
        <SectionLabel>How loud is it?</SectionLabel>
        <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="overwhelming" />
      </div>
    </WidgetStage>
  );
}

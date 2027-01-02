import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { EmotionWheelRadial } from "../../primitives";

export function MoodWheelWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [mood, setMood] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {mood ? mood : "arrive as you are"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mood });
            }}
            disabled={!mood}
            label="Check in"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          No need to explain it. Just point to the weather.
        </p>
        <EmotionWheelRadial
          value={mood}
          onChange={(next) => {
            hapticStep();
            setMood(next);
          }}
        />
      </div>
    </WidgetStage>
  );
}

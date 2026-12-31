import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { EmotionGrid, SectionLabel } from "../../primitives";

export function MoodWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [value, setValue] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {value ? value : "Name the weather"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mood: value });
            }}
            disabled={!value}
            label="Take the reading"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>The weather right now</SectionLabel>
        <EmotionGrid
          value={value}
          onChange={(next) => {
            hapticStep();
            setValue(next);
          }}
        />
      </div>
    </WidgetStage>
  );
}

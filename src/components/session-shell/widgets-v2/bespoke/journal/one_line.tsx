import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function OneLineWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [line, setLine] = useWidgetDraft<string>(def.id, "");
  const remaining = 120 - line.length;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {remaining} characters left
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ line: line.trim() });
            }}
            disabled={!line.trim()}
            label="Keep the line"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center font-serif text-xl leading-relaxed text-foreground/90">If today were one line, what would it say?</p>
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/25 p-4">
          <TextField
            value={line}
            onChange={(next) => setLine(next.slice(0, 120))}
            placeholder="Write the line"
            label="One line"
          />
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">One sentence. No explanation needed.</p>
      </div>
    </WidgetStage>
  );
}

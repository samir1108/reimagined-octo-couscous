import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function UnsentLetterWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            written, not sent
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: text.trim(), sent: false });
            }}
            disabled={!text.trim()}
            label="Leave it unsent"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm italic leading-relaxed text-muted-foreground">
          Say everything you would never send. No one reads this but you.
        </p>
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/25 p-4">
          <TextArea
            value={text}
            onChange={setText}
            minHeight={160}
            placeholder="Dear…"
            label="Unsent letter"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

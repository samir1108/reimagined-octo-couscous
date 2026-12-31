import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function InsightCardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {text.trim() ? "a line to keep" : "one line"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ insight: text.trim() });
            }}
            disabled={!text.trim()}
            label="Keep the insight"
          />
        </>
      }
    >
      <div className="relative overflow-hidden rounded-[28px] border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] p-5 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.06)]">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -left-2 top-0 font-serif text-5xl text-primary/20"
        >
          “
        </span>
        <TextArea
          value={text}
          onChange={setText}
          minHeight={110}
          placeholder="The one line you do not want to lose"
          label="Insight"
        />
      </div>
    </WidgetStage>
  );
}

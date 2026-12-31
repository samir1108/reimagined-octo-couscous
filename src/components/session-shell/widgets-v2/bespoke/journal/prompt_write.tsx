import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function PromptWriteWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [text, setText] = useWidgetDraft<string>(def.id, "");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[11px] text-muted-foreground">one honest answer</span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text });
            }}
            disabled={!text.trim()}
            label="Seal the answer"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
          />
          <p className="relative font-serif text-xl leading-relaxed text-foreground/95">{def.description}</p>
        </div>
        <TextArea value={text} onChange={setText} minHeight={140} placeholder="Answer without polishing." label="Response" />
      </div>
    </WidgetStage>
  );
}

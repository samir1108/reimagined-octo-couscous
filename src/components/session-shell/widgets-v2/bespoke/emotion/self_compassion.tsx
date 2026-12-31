import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { SectionLabel } from "../../primitives";

export function SelfCompassionWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ friend: string; need: string }>(def.id, { friend: "", need: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            speak to yourself kindly
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ friend: draft.friend.trim(), need: draft.need.trim() });
            }}
            disabled={!draft.friend.trim() && !draft.need.trim()}
            label="Offer it to yourself"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <SectionLabel>What would a good friend say?</SectionLabel>
          <div className="mt-2">
            <TextArea
              value={draft.friend}
              onChange={(friend) => setDraft((prev) => ({ ...prev, friend }))}
              minHeight={96}
              placeholder="They would not lecture you."
              label="What a friend would say"
            />
          </div>
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <SectionLabel>What do you need to hear?</SectionLabel>
          <div className="mt-2">
            <TextArea
              value={draft.need}
              onChange={(need) => setDraft((prev) => ({ ...prev, need }))}
              minHeight={84}
              placeholder="Say it in the second person: you…"
              label="What you need to hear"
            />
          </div>
        </div>
      </div>
    </WidgetStage>
  );
}

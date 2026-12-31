import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { SectionLabel } from "../../primitives";

export function InnerChildDialogueWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ younger: string; adult: string }>(def.id, { younger: "", adult: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            two voices, one page
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ younger: draft.younger.trim(), adult: draft.adult.trim() });
            }}
            disabled={!draft.younger.trim() && !draft.adult.trim()}
            label="Hold both"
          />
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 rounded-3xl border border-sky-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(125,211,252,0.10),transparent_70%)] p-3">
          <SectionLabel>The younger voice</SectionLabel>
          <TextArea
            value={draft.younger}
            onChange={(younger) => setDraft((prev) => ({ ...prev, younger }))}
            minHeight={120}
            placeholder="What does the younger one say?"
            label="Younger"
          />
        </div>
        <div className="space-y-1.5 rounded-3xl border border-emerald-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(52,211,153,0.10),transparent_70%)] p-3">
          <SectionLabel>The adult voice</SectionLabel>
          <TextArea
            value={draft.adult}
            onChange={(adult) => setDraft((prev) => ({ ...prev, adult }))}
            minHeight={120}
            placeholder="What does the adult say back?"
            label="Adult"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

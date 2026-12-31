import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function SelfInquiryWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ text: string; rounds: number }>(def.id, { text: "", rounds: 0 });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              hapticStep();
              setDraft((prev) => ({ ...prev, rounds: prev.rounds + 1 }));
            }}
            className="rounded-full text-muted-foreground"
          >
            Ask again ({draft.rounds})
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ text: draft.text.trim(), rounds: draft.rounds });
            }}
            disabled={!draft.text.trim() && draft.rounds === 0}
            label="Rest the question"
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
          <p className="relative font-display text-xl leading-relaxed text-foreground/95">{def.description}</p>
        </div>
        <TextArea
          value={draft.text}
          onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
          minHeight={120}
          placeholder="Answer honestly, then look again."
          label="Inquiry"
        />
      </div>
    </WidgetStage>
  );
}

import { TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function TeachBackWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ step: number; explanation: string; sentence: string }>(def.id, {
    step: 0,
    explanation: "",
    sentence: "",
  });
  const step = draft.step >= 1 ? 1 : 0;
  const canNext = step === 0 ? draft.explanation.trim().length > 0 : draft.sentence.trim().length > 0;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={2}
        label={step === 0 ? "Explain it" : "Simplify it"}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: 0 }));
          },
          disabled: step === 0,
        }}
        next={{
          label: step === 0 ? "Continue" : "Teach it back",
          disabled: !canNext,
          onClick: () => {
            if (step === 0) {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: 1 }));
            } else {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ explanation: draft.explanation.trim(), sentence: draft.sentence.trim() });
            }
          },
        }}
      >
        {step === 0 ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted-foreground">Explain it as if to someone who has never heard it.</p>
            <TextArea
              value={draft.explanation}
              onChange={(explanation) => setDraft((prev) => ({ ...prev, explanation }))}
              minHeight={120}
              placeholder="In your own words"
              label="Explanation"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted-foreground">Now the whole thing in one sentence.</p>
            <TextField
              value={draft.sentence}
              onChange={(sentence) => setDraft((prev) => ({ ...prev, sentence }))}
              placeholder="One sentence, simple enough for a child"
              label="One sentence"
            />
          </div>
        )}
      </WidgetStep>
    </WidgetStage>
  );
}

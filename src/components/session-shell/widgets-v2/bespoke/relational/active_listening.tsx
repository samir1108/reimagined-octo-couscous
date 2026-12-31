import { TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function ActiveListeningWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ step: number; reflect: string; question: string }>(def.id, {
    step: 0,
    reflect: "",
    question: "",
  });
  const step = Math.max(0, Math.min(2, draft.step));
  const canNext = step === 0 ? true : step === 1 ? draft.reflect.trim().length > 0 : draft.question.trim().length > 0;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={3}
        label={step === 0 ? "Listen first" : step === 1 ? "Reflect back" : "Ask one question"}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: step === 0,
        }}
        next={{
          label: step === 2 ? "Close the listening" : "Continue",
          disabled: !canNext,
          onClick: () => {
            if (step === 2) {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ reflect: draft.reflect.trim(), question: draft.question.trim() });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: prev.step + 1 }));
            }
          },
        }}
      >
        {step === 0 ? (
          <div className="rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-6 text-center">
            <p className="font-serif text-xl leading-relaxed text-foreground/95">Listen without planning your reply.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Let them finish. Notice the urge to fix, and let it wait.
            </p>
          </div>
        ) : null}
        {step === 1 ? (
          <TextArea
            value={draft.reflect}
            onChange={(reflect) => setDraft((prev) => ({ ...prev, reflect }))}
            minHeight={120}
            placeholder="So what I heard you say is…"
            label="Reflection"
          />
        ) : null}
        {step === 2 ? (
          <TextField
            value={draft.question}
            onChange={(question) => setDraft((prev) => ({ ...prev, question }))}
            placeholder="What do you need from me right now?"
            label="One question"
          />
        ) : null}
      </WidgetStep>
    </WidgetStage>
  );
}

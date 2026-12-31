import { TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const QUESTIONS = [
  { q: "What did you learn that I cannot learn yet?", hint: "Answer from ten years on." },
  { q: "What did you let go of first?", hint: "The thing that stopped mattering." },
  { q: "What mattered most, looking back?", hint: "One thing. Not a list." },
] as const;

export function FutureSelfInterviewWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ step: number; answers: string[] }>(def.id, {
    step: 0,
    answers: ["", "", ""],
  });
  const step = Math.max(0, Math.min(QUESTIONS.length - 1, draft.step));
  const current = QUESTIONS[step];
  const last = step === QUESTIONS.length - 1;

  const setAnswer = (value: string) =>
    setDraft((prev) => ({ ...prev, answers: prev.answers.map((item, index) => (index === step ? value : item)) }));

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={QUESTIONS.length}
        label={`Question ${step + 1} of ${QUESTIONS.length}`}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: step === 0,
        }}
        next={{
          label: last ? "Keep the answer" : "Next question",
          disabled: !draft.answers[step]?.trim(),
          onClick: () => {
            if (last) {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ answers: draft.answers.map((item) => item.trim()) });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: prev.step + 1 }));
            }
          },
        }}
      >
        <div className="space-y-3">
          <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
            <p className="font-serif text-xl leading-relaxed text-foreground/95">{current.q}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{current.hint}</p>
          </div>
          <TextArea
            value={draft.answers[step] ?? ""}
            onChange={setAnswer}
            minHeight={104}
            placeholder="Listen, then write."
            label={`Future reply ${step + 1}`}
          />
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

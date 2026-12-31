import { TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const QUESTIONS = [
  { q: "What do you believe is true here?", hint: "Say it plainly, as you would to a friend." },
  { q: "What if the opposite were also true?", hint: "Not to replace it — just to open it." },
  { q: "What would change if you held both?", hint: "A small action, a shift in posture, a sentence." },
] as const;

export function SocraticChatWidget({ def, emit }: WidgetProps) {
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
          label: last ? "Keep the dialogue" : "Next question",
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
          <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-4 text-center">
            <p className="font-display text-lg leading-relaxed text-foreground/95">{current.q}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{current.hint}</p>
          </div>
          <TextArea
            value={draft.answers[step] ?? ""}
            onChange={setAnswer}
            minHeight={112}
            placeholder="Write your answer"
            label={`Answer ${step + 1}`}
          />
        </div>
      </WidgetStep>
    </WidgetStage>
  );
}

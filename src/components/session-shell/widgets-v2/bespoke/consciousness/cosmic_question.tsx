import { useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const QUESTIONS = [
  "Who am I before the next thought arrives?",
  "What is looking through these eyes?",
  "Where does this moment come from?",
  "What never changes, even as everything does?",
  "Who is breathing right now?",
  "What remains when nothing is added?",
] as const;

export function CosmicQuestionWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [index, setIndex] = useState(0);
  const [text, setText] = useWidgetDraft<string>(def.id, "");
  const question = QUESTIONS[index % QUESTIONS.length];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              hapticStep();
              setIndex((value) => (value + 1) % QUESTIONS.length);
            }}
            className="rounded-full text-muted-foreground"
          >
            Another question
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ question, text: text.trim() });
            }}
            label="Sit with the question"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid min-h-[168px] place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-5 py-7 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-2xl"
          />
          <p className="relative font-serif text-2xl leading-relaxed text-foreground/95">{question}</p>
        </div>
        <TextArea
          value={text}
          onChange={setText}
          minHeight={80}
          placeholder="What arises? No need to answer fully. (optional)"
          label="Cosmic reply"
        />
      </div>
    </WidgetStage>
  );
}

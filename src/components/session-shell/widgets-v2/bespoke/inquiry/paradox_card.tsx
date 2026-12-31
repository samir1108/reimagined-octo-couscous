import { useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PARADOXES = [
  "The more you grasp, the more it slips.",
  "You are the observer, and the observed.",
  "Trying to be calm makes you restless.",
  "The self that wants to change is the self that resists change.",
  "Silence is full, and fullness is silent.",
  "You cannot hold a moment and keep it.",
] as const;

export function ParadoxCardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [index, setIndex] = useState(0);
  const [note, setNote] = useWidgetDraft<string>(def.id, "");
  const paradox = PARADOXES[index % PARADOXES.length];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              hapticStep();
              setIndex((value) => (value + 1) % PARADOXES.length);
            }}
            className="rounded-full text-muted-foreground"
          >
            Another
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ paradox, note: note.trim() });
            }}
            label="Sit with it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] px-5 py-7 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-2xl"
          />
          <p className="relative font-serif text-2xl leading-relaxed text-foreground/95">{paradox}</p>
        </div>
        <TextArea
          value={note}
          onChange={setNote}
          minHeight={72}
          placeholder="Do not solve it. Just say what it touches. (optional)"
          label="Paradox note"
        />
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";
import { ScaleRow } from "../../primitives";

const WORDS = ["settled", "uneasy", "tight", "loud", "flooded", "overwhelming"];

export function IntensitySliderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [value, setValue] = useWidgetDraft<number | null>(def.id, null);
  const word = value === null ? "—" : WORDS[Math.min(WORDS.length - 1, Math.floor((value / 10) * WORDS.length))];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {value === null ? "0–10" : `${value} / 10`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ intensity: value });
            }}
            disabled={value === null}
            label="Record"
          />
        </>
      }
    >
      <div className="space-y-4">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-4 py-6">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.2),transparent_70%)] blur-2xl"
          />
          <p className="relative font-display text-6xl font-light tabular-nums leading-none tracking-tight text-primary drop-shadow-[0_0_24px_hsl(var(--primary)/0.35)]">
            {value === null ? "—" : value}
          </p>
          <p className="relative mt-2 text-[11px] uppercase tracking-[0.26em] text-muted-foreground">{word}</p>
        </div>
        <ScaleRow value={value} onChange={setValue} low="settled" high="flooded" />
      </div>
    </WidgetStage>
  );
}

import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { WaveformMeter } from "../../primitives";

const MANTRAS = ["Om", "So Hum", "Om Namah Shivaya", "Hare Krishna", "Om Mani Padme Hum"] as const;

export function MantraPlayerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ mantra: string; repeats: number; playing: boolean }>(def.id, {
    mantra: MANTRAS[0],
    repeats: 0,
    playing: false,
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.repeats} {draft.repeats === 1 ? "round" : "rounds"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mantra: draft.mantra, repeats: draft.repeats });
            }}
            label="Carry the mantra"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-4 py-6">
          <p className="font-serif text-2xl leading-relaxed text-foreground/95">{draft.mantra}</p>
          <WaveformMeter active={draft.playing} bars={26} />
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                hapticStep();
                setDraft((prev) => ({ ...prev, playing: !prev.playing }));
              }}
              className="rounded-full"
            >
              {draft.playing ? "Pause" : "Begin repeating"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                hapticStep();
                setDraft((prev) => ({ ...prev, repeats: prev.repeats + 1 }));
              }}
              className="rounded-full"
            >
              Count a round
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Mantra">
          {MANTRAS.map((mantra) => {
            const active = draft.mantra === mantra;
            return (
              <button
                key={mantra}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, mantra }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {mantra}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

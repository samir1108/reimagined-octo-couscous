import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const RATES = [
  { id: "slow", label: "Slow", detail: "About 6 / min", bars: 2 },
  { id: "steady", label: "Steady", detail: "About 12 / min", bars: 4 },
  { id: "fast", label: "Fast", detail: "About 18 / min", bars: 6 },
] as const;

export function BreathRateMicWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked ?? "no microphone used"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ rate: picked });
            }}
            disabled={!picked}
            label="Record the rate"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Count your breaths for a minute. Pick what matches.
        </p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Breath rate">
          {RATES.map((rate) => {
            const active = picked === rate.id;
            return (
              <button
                key={rate.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setPicked(rate.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-3 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span className="flex items-end justify-center gap-1" aria-hidden>
                  {Array.from({ length: rate.bars }, (_, index) => (
                    <span key={index} className={cn("w-1.5 rounded-full", active ? "bg-primary/80" : "bg-border/60")} style={{ height: `${8 + index * 3}px` }} />
                  ))}
                </span>
                <span className={cn("mt-2 block text-sm", active ? "text-primary" : "text-foreground/85")}>{rate.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{rate.detail}</span>
              </button>
            );
          })}
        </div>
        <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
          No microphone is used. Just count and tap.
        </p>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const DURATIONS = [
  { minutes: 5, label: "Quick", detail: "One small taste" },
  { minutes: 10, label: "Steady", detail: "A real sit" },
  { minutes: 20, label: "Deep", detail: "Enough to settle" },
  { minutes: 30, label: "Long", detail: "Nowhere to be" },
] as const;

export function DurationChooserWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [minutes, setMinutes] = useWidgetDraft<number>(def.id, 10);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {minutes} minutes
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ minutes });
            }}
            label="Set the duration"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Duration">
          {DURATIONS.map((option) => {
            const active = minutes === option.minutes;
            return (
              <button
                key={option.minutes}
                type="button"
                onClick={() => {
                  hapticStep();
                  setMinutes(option.minutes);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border px-2 py-4 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.10] shadow-[0_14px_32px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.28),transparent_70%)]"
                  />
                )}
                <span className={cn("relative block font-display text-2xl font-light tabular-nums", active ? "text-primary" : "text-foreground/90")}>
                  {option.minutes}
                </span>
                <span className="relative mt-1 block text-[11px] text-muted-foreground">{option.label}</span>
                <span className="relative mt-0.5 block text-[10px] text-muted-foreground/70">{option.detail}</span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">You can always end early. The clock is a container, not a test.</p>
      </div>
    </WidgetStage>
  );
}

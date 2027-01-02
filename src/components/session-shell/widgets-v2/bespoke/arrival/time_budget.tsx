import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MINUTES = [5, 10, 15, 20, 30] as const;

export function TimeBudgetWidget({ def, emit }: WidgetProps) {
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
            label="Set the budget"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-2" role="group" aria-label="Minutes">
          {MINUTES.map((value) => {
            const active = minutes === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  hapticStep();
                  setMinutes(value);
                }}
                aria-pressed={active}
                className={cn(
                  "h-11 rounded-2xl border text-xs font-medium tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {value}
              </button>
            );
          })}
        </div>
        <div className="relative flex h-3 overflow-hidden rounded-full bg-border/25" aria-hidden>
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary/50 to-primary/90 transition-all duration-500"
            style={{ width: `${(minutes / 30) * 100}%`, boxShadow: "0 0 12px hsl(var(--primary)/0.5)" }}
          />
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">
          How much time do you actually have? Not how much you wish you had.
        </p>
      </div>
    </WidgetStage>
  );
}

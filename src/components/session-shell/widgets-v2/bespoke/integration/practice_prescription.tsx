import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;
const MINUTES = [5, 10, 20] as const;

export function PracticePrescriptionWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ days: number[]; minutes: number }>(def.id, { days: [], minutes: 10 });

  const toggle = (index: number) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      days: prev.days.includes(index) ? prev.days.filter((day) => day !== index) : [...prev.days, index].sort((a, b) => a - b),
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.days.length} {draft.days.length === 1 ? "day" : "days"} · {draft.minutes} min
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ days: draft.days, minutes: draft.minutes });
            }}
            disabled={draft.days.length === 0}
            label="Set the prescription"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Days">
          {DAYS.map((day, index) => {
            const on = draft.days.includes(index);
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggle(index)}
                aria-pressed={on}
                aria-label={`Day ${index + 1}`}
                className={cn(
                  "h-11 rounded-2xl border text-[11px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  on
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/70 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Minutes">
          {MINUTES.map((minutes) => {
            const active = draft.minutes === minutes;
            return (
              <button
                key={minutes}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, minutes }));
                }}
                aria-pressed={active}
                className={cn(
                  "h-10 rounded-2xl border text-xs font-medium tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {minutes} min
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

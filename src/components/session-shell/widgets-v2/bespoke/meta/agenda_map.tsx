import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PRIORITIES = ["Calm", "Clarity", "Grounding", "Energy", "Release"] as const;
const MINUTES = [5, 10, 20, 30] as const;

export function AgendaMapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ priorities: string[]; minutes: number }>(def.id, { priorities: [], minutes: 10 });

  const toggle = (value: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      priorities: prev.priorities.includes(value)
        ? prev.priorities.filter((item) => item !== value)
        : prev.priorities.length >= 3
          ? [...prev.priorities.slice(1), value]
          : [...prev.priorities, value],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.priorities.length ? draft.priorities.join(" · ") : "shape the sitting"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ priorities: draft.priorities, minutes: draft.minutes });
            }}
            disabled={draft.priorities.length === 0}
            label="Map the session"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">Pick up to three intentions for this sitting.</p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Priorities">
          {PRIORITIES.map((priority) => {
            const active = draft.priorities.includes(priority);
            return (
              <button
                key={priority}
                type="button"
                onClick={() => toggle(priority)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {priority}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Minutes">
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

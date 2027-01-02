import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MINUTES = [5, 10, 15, 20, 30] as const;

export function ProgressTraceWidget({ def, emit, events = [] }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [minutes, setMinutes] = useWidgetDraft<number>(def.id, 10);
  const completed = events.filter((event) => event.type === "complete").length;
  const trace = [0, 1, 2, 3, 4, 5, 6].map((slot) => 20 + ((slot * 37 + completed * 11) % 70));

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {completed} {completed === 1 ? "step" : "steps"} traced
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ minutes, completed });
            }}
            label="Log today's trace"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex h-36 items-end justify-center gap-2 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-4">
          {trace.map((height, index) => (
            <span
              key={index}
              className={cn(
                "w-4 rounded-t-md transition-all duration-500",
                index === trace.length - 1 ? "bg-primary/80 shadow-[0_0_14px_hsl(var(--primary)/0.6)]" : "bg-primary/30",
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground">How many minutes will you give today?</p>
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
                  "h-10 rounded-2xl border text-xs font-medium tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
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
      </div>
    </WidgetStage>
  );
}

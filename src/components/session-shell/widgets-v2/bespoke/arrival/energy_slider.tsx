import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const LEVELS = [
  { id: "low", label: "Low", detail: "Gentle practice", bars: 1 },
  { id: "medium", label: "Medium", detail: "A real sit", bars: 2 },
  { id: "high", label: "High", detail: "You have room", bars: 3 },
] as const;

export function EnergySliderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [energy, setEnergy] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {energy ?? "how much fuel?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ energy });
            }}
            disabled={!energy}
            label="Set the pace"
          />
        </>
      }
    >
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Energy">
        {LEVELS.map((level) => {
          const active = energy === level.id;
          return (
            <button
              key={level.id}
              type="button"
              onClick={() => {
                hapticStep();
                setEnergy(level.id);
              }}
              aria-pressed={active}
              className={cn(
                "relative overflow-hidden rounded-2xl border px-2 py-5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                active
                  ? "border-primary/55 bg-primary/[0.10] shadow-[0_14px_32px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              <span className="flex items-end justify-center gap-1" aria-hidden>
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={cn("w-2 rounded-full transition-all duration-300", bar <= level.bars ? "bg-primary/80" : "bg-border/50")}
                    style={{ height: `${bar * 8}px` }}
                  />
                ))}
              </span>
              <span className={cn("mt-2 block text-sm", active ? "text-primary" : "text-foreground/85")}>{level.label}</span>
              <span className="mt-0.5 block text-[10px] text-muted-foreground">{level.detail}</span>
            </button>
          );
        })}
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const VALUES = [
  "Honesty",
  "Freedom",
  "Care",
  "Courage",
  "Presence",
  "Faith",
  "Simplicity",
  "Justice",
  "Beauty",
  "Play",
] as const;

export function ValuesClarifierWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string[]>(def.id, []);

  const toggle = (value: string) => {
    hapticStep();
    setPicked((prev) => {
      if (prev.includes(value)) return prev.filter((item) => item !== value);
      if (prev.length >= 3) return [...prev.slice(1), value];
      return [...prev, value];
    });
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked.length} / 3 chosen
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ values: picked });
            }}
            disabled={picked.length === 0}
            label="Stand on these"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Pick the three you would want to be remembered for.
        </p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Values">
          {VALUES.map((value) => {
            const active = picked.includes(value);
            return (
              <button
                key={value}
                type="button"
                onClick={() => toggle(value)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_20px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {value}
              </button>
            );
          })}
        </div>
        {picked.length > 0 ? (
          <p className="text-center text-[11px] italic text-primary/75">{picked.join(" · ")}</p>
        ) : null}
      </div>
    </WidgetStage>
  );
}

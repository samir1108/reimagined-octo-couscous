import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PATTERNS = [
  { id: "loop", label: "Loop", path: "M10 50 Q30 15 50 50 T90 50 M50 10 Q20 35 50 50 T50 90" },
  { id: "lotus", label: "Lotus", path: "M50 85 Q20 55 50 20 Q80 55 50 85 M50 85 Q10 70 20 40 Q45 55 50 85 M50 85 Q90 70 80 40 Q55 55 50 85" },
  { id: "star", label: "Star", path: "M50 15 L60 42 L88 42 L66 60 L75 88 L50 70 L25 88 L34 60 L12 42 L40 42 Z" },
] as const;

export function KolamDrawWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [pattern, setPattern] = useWidgetDraft<string>(def.id, "loop");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {pattern} kolam
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ pattern });
            }}
            label="Keep the kolam"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] py-5">
          <span
            aria-hidden
            className="pointer-events-none absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_65%)] blur-2xl"
          />
          <svg viewBox="0 0 100 100" className="relative h-44 w-44" role="img" aria-label={`${pattern} kolam`}>
            <path
              d={PATTERNS.find((item) => item.id === pattern)?.path ?? PATTERNS[0].path}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
            {[20, 50, 80].map((x) =>
              [20, 50, 80].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="currentColor" opacity="0.45" />),
            )}
          </svg>
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Kolam pattern">
          {PATTERNS.map((item) => {
            const active = pattern === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setPattern(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-3 py-2.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

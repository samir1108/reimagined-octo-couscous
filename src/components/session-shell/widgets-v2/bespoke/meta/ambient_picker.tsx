import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const SCENES = [
  { id: "aurora", label: "Aurora Veil", art: "linear-gradient(135deg, rgba(52,211,153,0.45), rgba(129,140,248,0.3))" },
  { id: "ocean", label: "Tidal Horizon", art: "linear-gradient(135deg, rgba(56,189,248,0.45), rgba(37,99,235,0.32))" },
  { id: "forest", label: "Firefly Grove", art: "linear-gradient(135deg, rgba(74,222,128,0.4), rgba(20,83,45,0.35))" },
  { id: "cosmos", label: "Deep Cosmos", art: "linear-gradient(135deg, rgba(139,92,246,0.45), rgba(30,27,75,0.45))" },
  { id: "rain", label: "Rain on Glass", art: "linear-gradient(135deg, rgba(148,163,184,0.45), rgba(51,65,85,0.35))" },
  { id: "snow", label: "Quiet Snowfall", art: "linear-gradient(135deg, rgba(226,232,240,0.45), rgba(147,197,253,0.25))" },
  { id: "zen", label: "Still Water", art: "linear-gradient(135deg, rgba(45,212,191,0.4), rgba(15,118,110,0.3))" },
  { id: "lanterns", label: "Lanterns", art: "linear-gradient(135deg, rgba(251,146,60,0.45), rgba(190,24,93,0.3))" },
] as const;

export function AmbientPickerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [scene, setScene] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {scene ?? "set the world"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ scene });
            }}
            disabled={!scene}
            label="Set the world"
          />
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Scene">
        {SCENES.map((option) => {
          const active = scene === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                hapticStep();
                setScene(option.id);
              }}
              aria-pressed={active}
              className={cn(
                "group relative overflow-hidden rounded-2xl border p-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                active
                  ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              <span aria-hidden className="block h-12 w-full rounded-xl opacity-80" style={{ background: option.art }} />
              <span className="mt-2 flex items-center justify-between gap-1">
                <span className={cn("text-[13px]", active ? "text-primary" : "text-foreground/85")}>{option.label}</span>
                <span
                  aria-hidden
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full border transition-all",
                    active ? "border-primary/80 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" : "border-border/60",
                  )}
                />
              </span>
            </button>
          );
        })}
      </div>
    </WidgetStage>
  );
}

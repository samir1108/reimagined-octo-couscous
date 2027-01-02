import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const TUNES = [
  { id: "5", label: "5 breaths / min", detail: "In 6 · out 6", art: "linear-gradient(135deg, rgba(56,189,248,0.35), rgba(129,140,248,0.2))" },
  { id: "5.5", label: "5.5 breaths / min", detail: "In 5.5 · out 5.5", art: "linear-gradient(135deg, rgba(52,211,153,0.35), rgba(56,189,248,0.2))" },
  { id: "6", label: "6 breaths / min", detail: "In 5 · out 5", art: "linear-gradient(135deg, rgba(251,191,36,0.35), rgba(244,114,182,0.2))" },
] as const;

export function ResonanceTunerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [tune, setTune] = useWidgetDraft<string>(def.id, "5.5");

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {tune} / min
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ rate: tune });
            }}
            label="Tune the breath"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-2" role="group" aria-label="Breath rate">
          {TUNES.map((item) => {
            const active = tune === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setTune(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: item.art }} />
                <span className="ml-3 block text-sm text-foreground/90">{item.label}</span>
                <span className="ml-3 mt-0.5 block text-[11px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
        <p className="text-center text-[11px] italic text-muted-foreground">
          Resonance is the pace where the breath feels effortless. Find yours.
        </p>
      </div>
    </WidgetStage>
  );
}

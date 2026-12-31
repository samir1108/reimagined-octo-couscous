import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const MUDRAS = [
  { id: "gyan", label: "Gyan", detail: "Index to thumb — steadiness", art: "radial-gradient(circle at 30% 30%, rgba(56,189,248,0.4), transparent 70%)" },
  { id: "chin", label: "Chin", detail: "Index to thumb, palm up — clarity", art: "radial-gradient(circle at 70% 30%, rgba(167,139,250,0.4), transparent 70%)" },
  { id: "anjali", label: "Anjali", detail: "Palms pressed — offering", art: "radial-gradient(circle at 30% 70%, rgba(251,191,36,0.4), transparent 70%)" },
  { id: "apana", label: "Apana", detail: "Fingertips touching — release", art: "radial-gradient(circle at 70% 70%, rgba(52,211,153,0.4), transparent 70%)" },
  { id: "prana", label: "Prana", detail: "Last two fingers join — breath", art: "radial-gradient(circle at 50% 50%, rgba(244,114,182,0.4), transparent 70%)" },
] as const;

export function MudraPickerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [mudra, setMudra] = useWidgetDraft<string | null>(def.id, null);
  const chosen = MUDRAS.find((item) => item.id === mudra) ?? null;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.label : "Choose a mudra"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ mudra });
            }}
            disabled={!mudra}
            label="Take the mudra"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Mudra">
          {MUDRAS.map((item) => {
            const active = mudra === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setMudra(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                <span aria-hidden className="block h-12 w-full rounded-xl" style={{ background: item.art }} />
                <span className="mt-2 flex items-center justify-between gap-1">
                  <span className={cn("text-sm", active ? "text-primary" : "text-foreground/90")}>{item.label}</span>
                  <span
                    aria-hidden
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full border transition-all",
                      active ? "border-primary/80 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" : "border-border/60",
                    )}
                  />
                </span>
                <span className="mt-0.5 block text-[10px] leading-relaxed text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

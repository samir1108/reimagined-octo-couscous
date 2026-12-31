import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const ARCHETYPES = [
  { id: "seeker", label: "Seeker", detail: "Always looking", art: "radial-gradient(circle at 30% 30%, rgba(56,189,248,0.4), transparent 70%)" },
  { id: "mystic", label: "Mystic", detail: "Listens to the unseen", art: "radial-gradient(circle at 70% 30%, rgba(167,139,250,0.4), transparent 70%)" },
  { id: "sage", label: "Sage", detail: "Speaks slowly", art: "radial-gradient(circle at 30% 70%, rgba(251,191,36,0.4), transparent 70%)" },
  { id: "warrior", label: "Warrior", detail: "Moves with courage", art: "radial-gradient(circle at 70% 70%, rgba(244,63,94,0.4), transparent 70%)" },
  { id: "healer", label: "Healer", detail: "Tends what hurts", art: "radial-gradient(circle at 50% 35%, rgba(52,211,153,0.4), transparent 70%)" },
  { id: "creator", label: "Creator", detail: "Makes something", art: "radial-gradient(circle at 50% 70%, rgba(251,146,60,0.4), transparent 70%)" },
] as const;

export function ArchetypePickerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);
  const chosen = ARCHETYPES.find((item) => item.id === picked) ?? null;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.label : "which one is alive?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ archetype: picked });
            }}
            disabled={!picked}
            label="Walk with it"
          />
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Archetype">
        {ARCHETYPES.map((item) => {
          const active = picked === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                hapticStep();
                setPicked(item.id);
              }}
              aria-pressed={active}
              className={cn(
                "relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                active
                  ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              <span aria-hidden className="mx-auto block h-12 w-12 rounded-full" style={{ background: item.art }} />
              <span className={cn("mt-2 block text-center text-sm", active ? "text-primary" : "text-foreground/90")}>{item.label}</span>
              <span className="mt-0.5 block text-center text-[10px] text-muted-foreground">{item.detail}</span>
            </button>
          );
        })}
      </div>
    </WidgetStage>
  );
}

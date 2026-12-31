import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const COLORS = [
  { id: "dawn", label: "Dawn", hex: "rgba(251,191,36,0.7)" },
  { id: "rose", label: "Rose", hex: "rgba(244,114,182,0.7)" },
  { id: "sea", label: "Sea", hex: "rgba(56,189,248,0.7)" },
  { id: "teal", label: "Teal", hex: "rgba(45,212,191,0.7)" },
  { id: "violet", label: "Violet", hex: "rgba(167,139,250,0.7)" },
  { id: "sand", label: "Sand", hex: "rgba(217,195,160,0.7)" },
  { id: "moss", label: "Moss", hex: "rgba(132,204,22,0.65)" },
  { id: "slate", label: "Slate", hex: "rgba(148,163,184,0.6)" },
] as const;

export function MoodBoardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string[]>(def.id, []);

  const toggle = (id: string) => {
    hapticStep();
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 5) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked.length} / 5 swatches
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ colors: picked });
            }}
            disabled={picked.length === 0}
            label="Set the mood board"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex h-24 items-center justify-center gap-1.5 overflow-hidden rounded-3xl border border-border/30 bg-card/20 px-4">
          {picked.length === 0 ? (
            <p className="text-[11px] uppercase tracking-[0.24em] text-muted-foreground/60">choose colors</p>
          ) : (
            picked.map((id) => {
              const color = COLORS.find((item) => item.id === id);
              return (
                <span
                  key={id}
                  className="h-14 flex-1 rounded-xl transition-all duration-300"
                  style={{ background: color?.hex ?? "transparent" }}
                />
              );
            })
          )}
        </div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Mood colors">
          {COLORS.map((color) => {
            const active = picked.includes(color.id);
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => toggle(color.id)}
                aria-pressed={active}
                aria-label={color.label}
                className={cn(
                  "grid h-12 place-items-center rounded-2xl border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active ? "border-primary/60 shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]" : "border-border/35 hover:border-primary/40",
                )}
              >
                <span className="h-6 w-6 rounded-full" style={{ background: color.hex }} />
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

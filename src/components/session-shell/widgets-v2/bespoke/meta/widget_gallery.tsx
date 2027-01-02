import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FAMILIES = [
  { id: "breath", label: "Breath", art: "radial-gradient(circle at 35% 30%, rgba(56,189,248,0.42), transparent 70%)" },
  { id: "body", label: "Body", art: "radial-gradient(circle at 35% 30%, rgba(45,212,191,0.42), transparent 70%)" },
  { id: "emotion", label: "Emotion", art: "radial-gradient(circle at 35% 30%, rgba(244,114,182,0.42), transparent 70%)" },
  { id: "journal", label: "Journal", art: "radial-gradient(circle at 35% 30%, rgba(251,191,36,0.42), transparent 70%)" },
  { id: "sound", label: "Sound", art: "radial-gradient(circle at 35% 30%, rgba(167,139,250,0.42), transparent 70%)" },
  { id: "wisdom", label: "Wisdom", art: "radial-gradient(circle at 35% 30%, rgba(250,204,21,0.42), transparent 70%)" },
] as const;

export function WidgetGalleryWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [family, setFamily] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {family ? family : "explore a family"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ family });
            }}
            disabled={!family}
            label="Open the gallery"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex justify-center">
          <div
            className={cn(
              "relative grid h-24 w-24 place-items-center rounded-2xl border border-border/35 transition-all duration-500",
              family ? "rotate-6 scale-105" : "",
            )}
            style={{
              background: family
                ? (FAMILIES.find((item) => item.id === family)?.art ?? "transparent")
                : "linear-gradient(135deg, rgba(148,163,184,0.2), rgba(30,41,59,0.15))",
            }}
          >
            <span className="h-2 w-2 rounded-full bg-white/70 shadow-[0_0_16px_rgba(255,255,255,0.6)]" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Widget family">
          {FAMILIES.map((item) => {
            const active = family === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setFamily(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border p-2 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/[0.10] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span aria-hidden className="mx-auto mb-1.5 block h-8 w-full rounded-lg" style={{ background: item.art }} />
                <span className={cn("text-[12px]", active ? "text-primary" : "text-foreground/85")}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

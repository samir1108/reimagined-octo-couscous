import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const ITEMS = [
  { id: "flower", label: "Flower", art: "rgba(244,114,182,0.7)" },
  { id: "lamp", label: "Lamp", art: "rgba(251,191,36,0.8)" },
  { id: "incense", label: "Incense", art: "rgba(148,163,184,0.7)" },
  { id: "stone", label: "Stone", art: "rgba(120,113,108,0.7)" },
  { id: "photo", label: "Photo", art: "rgba(125,211,252,0.7)" },
  { id: "water", label: "Water", art: "rgba(45,212,191,0.7)" },
] as const;

export function AltarBuilderWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string[]>(def.id, []);

  const toggle = (id: string) => {
    hapticStep();
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked.length} / 3 placed
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ items: picked });
            }}
            disabled={picked.length === 0}
            label="Set the altar"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex items-center justify-center gap-4 overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_100%,hsl(var(--primary)/0.16),transparent_70%)] px-4 py-6">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.18),transparent_70%)] blur-2xl"
          />
          {[0, 1, 2].map((slot) => {
            const item = ITEMS.find((entry) => entry.id === picked[slot]);
            return (
              <span
                key={slot}
                className={cn(
                  "relative grid h-14 w-14 place-items-center rounded-full border transition-all duration-300",
                  item ? "border-primary/40" : "border-dashed border-border/40",
                )}
              >
                {item ? (
                  <span
                    className="h-6 w-6 rounded-full shadow-[0_0_16px_rgba(255,255,255,0.2)]"
                    style={{ background: item.art }}
                  />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-border/60" />
                )}
              </span>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Altar items">
          {ITEMS.map((item) => {
            const active = picked.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggle(item.id)}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-3 text-center text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                )}
              >
                <span aria-hidden className="mx-auto mb-1.5 block h-4 w-4 rounded-full" style={{ background: item.art }} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

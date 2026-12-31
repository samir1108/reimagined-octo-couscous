import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const SCENES = [
  { id: "dawn", label: "Dawn", style: "linear-gradient(160deg, rgba(251,191,36,0.3), rgba(244,114,182,0.12))" },
  { id: "night", label: "Night", style: "linear-gradient(160deg, rgba(139,92,246,0.3), rgba(15,23,42,0.25))" },
  { id: "forest", label: "Forest", style: "linear-gradient(160deg, rgba(74,222,128,0.28), rgba(20,83,45,0.18))" },
  { id: "ocean", label: "Ocean", style: "linear-gradient(160deg, rgba(56,189,248,0.3), rgba(37,99,235,0.18))" },
] as const;
const ITEMS = [
  { id: "flame", label: "Flame", hex: "rgba(251,191,36,0.85)" },
  { id: "flower", label: "Flower", hex: "rgba(244,114,182,0.8)" },
  { id: "stone", label: "Stone", hex: "rgba(148,163,184,0.8)" },
  { id: "water", label: "Water", hex: "rgba(45,212,191,0.8)" },
] as const;

export function AltarSceneWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ scene: string; items: string[] }>(def.id, { scene: "dawn", items: [] });
  const scene = SCENES.find((item) => item.id === draft.scene) ?? SCENES[0];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {scene.label} · {draft.items.length} items
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ scene: draft.scene, items: draft.items });
            }}
            disabled={draft.items.length === 0}
            label="Set the scene"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div
          className="relative flex h-40 items-end justify-center gap-4 overflow-hidden rounded-3xl border border-border/35 px-4 pb-6"
          style={{ background: scene.style }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.2),transparent_70%)] blur-2xl"
          />
          {draft.items.length === 0 ? (
            <p className="self-center text-[11px] uppercase tracking-[0.24em] text-foreground/60">place something here</p>
          ) : (
            draft.items.map((id) => {
              const item = ITEMS.find((entry) => entry.id === id);
              return (
                <span
                  key={id}
                  className="relative h-10 w-10 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                  style={{ background: item?.hex ?? "transparent" }}
                />
              );
            })
          )}
        </div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Scene backdrop">
          {SCENES.map((option) => {
            const active = draft.scene === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, scene: option.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-2 text-[11px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Scene items">
          {ITEMS.map((item) => {
            const active = draft.items.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({
                    ...prev,
                    items: prev.items.includes(item.id)
                      ? prev.items.filter((entry) => entry !== item.id)
                      : [...prev.items, item.id].slice(-4),
                  }));
                }}
                aria-pressed={active}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: item.hex }} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

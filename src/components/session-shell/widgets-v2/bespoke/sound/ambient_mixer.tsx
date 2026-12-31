import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { WaveformMeter } from "../../primitives";

const LAYERS = [
  { id: "rain", label: "Rain on glass" },
  { id: "drone", label: "Low drone" },
  { id: "ocean", label: "Slow ocean" },
  { id: "fire", label: "Soft fire" },
  { id: "forest", label: "Night forest" },
] as const;

export function AmbientMixerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ layers: string[]; gain: number }>(def.id, { layers: ["rain"], gain: 50 });

  const toggle = (id: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      layers: prev.layers.includes(id) ? prev.layers.filter((layer) => layer !== id) : [...prev.layers, id],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.layers.length} {draft.layers.length === 1 ? "layer" : "layers"} · {draft.gain}%
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ layers: draft.layers, gain: draft.gain });
            }}
            label="Set the mix"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] px-4 py-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.16),transparent_70%)] blur-2xl"
          />
          <div className="relative flex justify-center">
            <WaveformMeter active={draft.layers.length > 0} bars={26} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Layers">
          {LAYERS.map((layer) => {
            const on = draft.layers.includes(layer.id);
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => toggle(layer.id)}
                aria-pressed={on}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  on
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/70 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {layer.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-border/30 bg-card/25 px-3 py-2.5">
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={draft.gain}
            aria-label="Layered volume"
            onChange={(event) => setDraft((prev) => ({ ...prev, gain: Number(event.target.value) }))}
            className="w-full cursor-pointer accent-primary"
          />
          <span className="w-10 text-right text-[11px] tabular-nums text-primary/85">{draft.gain}</span>
        </div>
      </div>
    </WidgetStage>
  );
}

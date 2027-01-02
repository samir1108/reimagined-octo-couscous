import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

const PLACES = ["jaw", "shoulders", "chest", "belly", "back", "hands"] as const;

export function TensionHeatmapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ places: string[]; level: number | null }>(def.id, { places: [], level: null });

  const toggle = (place: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      places: prev.places.includes(place) ? prev.places.filter((item) => item !== place) : [...prev.places, place],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.places.length} {draft.places.length === 1 ? "area" : "areas"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ places: draft.places, level: draft.level });
            }}
            disabled={draft.places.length === 0}
            label="Map the tension"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>Where do you hold it?</SectionLabel>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tension places">
          {PLACES.map((place) => {
            const on = draft.places.includes(place);
            return (
              <button
                key={place}
                type="button"
                onClick={() => toggle(place)}
                aria-pressed={on}
                className={cn(
                  "rounded-2xl border px-2 py-3 text-[12px] capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  on
                    ? "border-primary/55 bg-primary/[0.14] text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {place}
              </button>
            );
          })}
        </div>
        <SectionLabel>How tight is it?</SectionLabel>
        <ScaleRow value={draft.level} onChange={(level) => setDraft((prev) => ({ ...prev, level }))} low="loose" high="knotted" />
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

const REGIONS = ["head", "neck", "shoulders", "chest", "back", "belly", "arms", "hands", "hips", "legs", "feet"] as const;

export function PainMapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ regions: string[]; intensity: number | null }>(def.id, {
    regions: [],
    intensity: null,
  });
  const toggle = (region: string) => {
    hapticStep();
    setDraft((prev) => ({
      ...prev,
      regions: prev.regions.includes(region) ? prev.regions.filter((item) => item !== region) : [...prev.regions, region],
    }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.regions.length} {draft.regions.length === 1 ? "place" : "places"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ regions: draft.regions, intensity: draft.intensity });
            }}
            disabled={draft.regions.length === 0}
            label="Map the pain"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>Where does it live?</SectionLabel>
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4" role="group" aria-label="Pain regions">
          {REGIONS.map((region) => {
            const on = draft.regions.includes(region);
            return (
              <button
                key={region}
                type="button"
                onClick={() => toggle(region)}
                aria-pressed={on}
                className={cn(
                  "relative overflow-hidden rounded-xl border px-2 py-2.5 text-[11px] capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  on
                    ? "border-primary/55 bg-primary/[0.14] text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {on && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--primary)/0.32),transparent_70%)]"
                  />
                )}
                <span className="relative">{region}</span>
              </button>
            );
          })}
        </div>
        <SectionLabel>How loud is it?</SectionLabel>
        <ScaleRow value={draft.intensity} onChange={(intensity) => setDraft((prev) => ({ ...prev, intensity }))} low="barely there" high="all-consuming" />
      </div>
    </WidgetStage>
  );
}

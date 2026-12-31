import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const SLOTS = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
] as const;
const FEELINGS = ["calm", "tense", "tender", "heavy", "bright", "flat"] as const;

export function EmotionTimelineWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<Record<string, string | null>>(def.id, { morning: null, afternoon: null, evening: null });
  const filled = SLOTS.every((slot) => draft[slot.key]);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {SLOTS.filter((slot) => draft[slot.key]).length} / 3 days
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ timeline: draft });
            }}
            disabled={!filled}
            label="See the shape"
          />
        </>
      }
    >
      <div className="space-y-2">
        {SLOTS.map((slot) => (
          <div key={slot.key} className="rounded-3xl border border-border/30 bg-card/20 p-3">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.26em] text-muted-foreground">{slot.label}</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={slot.label}>
              {FEELINGS.map((feeling) => {
                const active = draft[slot.key] === feeling;
                return (
                  <button
                    key={feeling}
                    type="button"
                    onClick={() => {
                      hapticStep();
                      setDraft((prev) => ({ ...prev, [slot.key]: feeling }));
                    }}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12px] capitalize transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                      active
                        ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                        : "border-border/35 bg-card/15 text-foreground/70 hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {feeling}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </WidgetStage>
  );
}

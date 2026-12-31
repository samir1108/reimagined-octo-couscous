import { TextField, PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

const TRIGGERS = ["Conflict", "Criticism", "Uncertainty", "Rejection", "Silence", "Overwhelm"] as const;

export function TriggerMapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ trigger: string | null; intensity: number | null; note: string }>(def.id, {
    trigger: null,
    intensity: null,
    note: "",
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.trigger ?? "Name the trigger"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ trigger: draft.trigger, intensity: draft.intensity, note: draft.note.trim() });
            }}
            disabled={!draft.trigger}
            label="Map the trigger"
          />
        </>
      }
    >
      <div className="space-y-3">
        <SectionLabel>What touched it?</SectionLabel>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Trigger">
          {TRIGGERS.map((trigger) => {
            const active = draft.trigger === trigger;
            return (
              <button
                key={trigger}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, trigger }));
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/25 text-foreground/80 hover:-translate-y-px hover:border-primary/35 hover:text-foreground",
                )}
              >
                {trigger}
              </button>
            );
          })}
        </div>
        <SectionLabel>How strong is the pull?</SectionLabel>
        <ScaleRow value={draft.intensity} onChange={(intensity) => setDraft((prev) => ({ ...prev, intensity }))} low="faint" high="magnetic" />
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="What did it promise or threaten? (optional)"
          label="Trigger note"
        />
      </div>
    </WidgetStage>
  );
}

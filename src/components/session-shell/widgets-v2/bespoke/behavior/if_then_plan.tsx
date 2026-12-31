import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const OBSTACLES = ["Boredom", "Tiredness", "Rejection", "Distraction", "Craving"] as const;

export function IfThenPlanWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ when: string; then: string }>(def.id, { when: "", then: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.when ? draft.when : "plan the obstacle"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ when: draft.when.trim(), then: draft.then.trim() });
            }}
            disabled={!draft.when.trim() || !draft.then.trim()}
            label="Plan the obstacle"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Common obstacles">
          {OBSTACLES.map((obstacle) => {
            const active = draft.when === obstacle;
            return (
              <button
                key={obstacle}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, when: prev.when === obstacle ? "" : obstacle }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {obstacle}
              </button>
            );
          })}
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">If / when this happens</p>
          <TextField value={draft.when} onChange={(when) => setDraft((prev) => ({ ...prev, when }))} placeholder="Describe the obstacle" label="Obstacle" />
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">Then I will</p>
          <TextField value={draft.then} onChange={(then) => setDraft((prev) => ({ ...prev, then }))} placeholder="…then I will do this" label="Response" />
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { WidgetStep } from "../../kit/WidgetStep";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

const TRUTHS = ["Yes, completely", "Partly", "Not sure", "No"] as const;

export function BeliefAuditWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ step: number; belief: string; truth: string | null; cost: number | null }>(def.id, {
    step: 0,
    belief: "",
    truth: null,
    cost: null,
  });
  const step = Math.max(0, Math.min(2, draft.step));
  const canNext = step === 0 ? draft.belief.trim().length > 0 : step === 1 ? Boolean(draft.truth) : true;

  return (
    <WidgetStage family={def.family}>
      <WidgetStep
        index={step}
        total={3}
        label={step === 0 ? "Name the belief" : step === 1 ? "Is it true?" : "What does it cost?"}
        back={{
          onClick: () => {
            hapticStep();
            setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }));
          },
          disabled: step === 0,
        }}
        next={{
          label: step === 2 ? "Audit complete" : "Continue",
          disabled: !canNext,
          onClick: () => {
            if (step === 2) {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ belief: draft.belief.trim(), truth: draft.truth, cost: draft.cost });
            } else {
              hapticStep();
              setDraft((prev) => ({ ...prev, step: prev.step + 1 }));
            }
          },
        }}
      >
        {step === 0 ? (
          <TextField
            value={draft.belief}
            onChange={(belief) => setDraft((prev) => ({ ...prev, belief }))}
            placeholder="The thought you keep believing"
            label="Belief"
          />
        ) : null}
        {step === 1 ? (
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Is it true">
            {TRUTHS.map((truth) => {
              const active = draft.truth === truth;
              return (
                <button
                  key={truth}
                  type="button"
                  onClick={() => {
                    hapticStep();
                    setDraft((prev) => ({ ...prev, truth }));
                  }}
                  aria-pressed={active}
                  className={cn(
                    "rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                    active
                      ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                      : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                  )}
                >
                  {truth}
                </button>
              );
            })}
          </div>
        ) : null}
        {step === 2 ? (
          <div className="space-y-3">
            <SectionLabel>What has believing it cost?</SectionLabel>
            <ScaleRow value={draft.cost} onChange={(cost) => setDraft((prev) => ({ ...prev, cost }))} low="little" high="a lot" />
          </div>
        ) : null}
      </WidgetStep>
    </WidgetStage>
  );
}

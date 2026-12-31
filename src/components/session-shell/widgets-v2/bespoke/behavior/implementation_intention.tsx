import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function ImplementationIntentionWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ when: string; then: string; reason: string }>(def.id, {
    when: "",
    then: "",
    reason: "",
  });
  const ready = draft.when.trim() && draft.then.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ready ? "if → then" : "one trigger, one action"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ when: draft.when.trim(), then: draft.then.trim(), reason: draft.reason.trim() });
            }}
            disabled={!ready}
            label="Set the intention"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">When / if</p>
          <TextField value={draft.when} onChange={(when) => setDraft((prev) => ({ ...prev, when }))} placeholder="If this happens…" label="Trigger" />
        </div>
        <div aria-hidden className="flex justify-center text-[11px] text-primary/70">
          ↓
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">Then I will</p>
          <TextField value={draft.then} onChange={(then) => setDraft((prev) => ({ ...prev, then }))} placeholder="…I will do this" label="Response" />
        </div>
        <TextField
          value={draft.reason}
          onChange={(reason) => setDraft((prev) => ({ ...prev, reason }))}
          placeholder="Because… (optional)"
          label="Reason"
        />
      </div>
    </WidgetStage>
  );
}

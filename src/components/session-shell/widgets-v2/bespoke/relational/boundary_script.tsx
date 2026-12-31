import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function BoundaryScriptWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ trigger: string; need: string; action: string }>(def.id, {
    trigger: "",
    need: "",
    action: "",
  });
  const ready = draft.trigger.trim() && draft.action.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ready ? "a clear boundary" : "build the script"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ trigger: draft.trigger.trim(), need: draft.need.trim(), action: draft.action.trim() });
            }}
            disabled={!ready}
            label="Hold the boundary"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          A boundary is not a punishment. It is what you will do to stay kind.
        </p>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">When</p>
          <TextField value={draft.trigger} onChange={(trigger) => setDraft((prev) => ({ ...prev, trigger }))} placeholder="When this happens…" label="Trigger" />
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">I need</p>
          <TextField value={draft.need} onChange={(need) => setDraft((prev) => ({ ...prev, need }))} placeholder="What I need is… (optional)" label="Need" />
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">I will</p>
          <TextField value={draft.action} onChange={(action) => setDraft((prev) => ({ ...prev, action }))} placeholder="What I will do next time" label="Boundary action" />
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function HabitStackWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ anchor: string; habit: string }>(def.id, { anchor: "", habit: "" });
  const ready = draft.anchor.trim() && draft.habit.trim();

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {ready ? "linked" : "anchor + habit"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ anchor: draft.anchor.trim(), habit: draft.habit.trim() });
            }}
            disabled={!ready}
            label="Stack the habit"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex items-center justify-center gap-3 rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5">
          <span className="h-10 w-10 rounded-full border border-sky-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(125,211,252,0.4),transparent_70%)]" aria-hidden />
          <span className="h-px w-10 bg-primary/30" aria-hidden />
          <span className="h-10 w-10 rounded-full border border-primary/40 bg-[radial-gradient(circle_at_35%_30%,hsl(var(--primary)/0.4),transparent_70%)]" aria-hidden />
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">After I</p>
          <TextField value={draft.anchor} onChange={(anchor) => setDraft((prev) => ({ ...prev, anchor }))} placeholder="An existing habit" label="Anchor" />
        </div>
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">I will</p>
          <TextField value={draft.habit} onChange={(habit) => setDraft((prev) => ({ ...prev, habit }))} placeholder="The new, tiny habit" label="New habit" />
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function EnvironmentDesignWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ add: string; remove: string }>(def.id, { add: "", remove: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.add.trim() || draft.remove.trim() ? "the room becomes the cue" : "design the space"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ add: draft.add.trim(), remove: draft.remove.trim() });
            }}
            disabled={!draft.add.trim() && !draft.remove.trim()}
            label="Design the space"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-emerald-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(52,211,153,0.08),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-emerald-200/80">Add to my space</p>
          <TextField
            value={draft.add}
            onChange={(add) => setDraft((prev) => ({ ...prev, add }))}
            placeholder="A cushion, a timer, a candle…"
            label="Add to space"
          />
        </div>
        <div className="rounded-3xl border border-rose-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(244,114,182,0.08),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-rose-200/80">Remove from my space</p>
          <TextField
            value={draft.remove}
            onChange={(remove) => setDraft((prev) => ({ ...prev, remove }))}
            placeholder="The phone, the clutter, the noise…"
            label="Remove from space"
          />
        </div>
      </div>
    </WidgetStage>
  );
}

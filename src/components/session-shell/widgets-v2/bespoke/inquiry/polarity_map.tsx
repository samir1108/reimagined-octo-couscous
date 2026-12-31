import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function PolarityMapWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ left: string; right: string; bridge: string }>(def.id, {
    left: "",
    right: "",
    bridge: "",
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            both can be true
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ left: draft.left.trim(), right: draft.right.trim(), bridge: draft.bridge.trim() });
            }}
            disabled={!draft.left.trim() || !draft.right.trim()}
            label="Hold the tension"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-sky-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(125,211,252,0.10),transparent_70%)] p-3">
            <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-sky-200/80">This is true</p>
            <TextField
              value={draft.left}
              onChange={(left) => setDraft((prev) => ({ ...prev, left }))}
              placeholder="One side"
              label="One side"
            />
          </div>
          <div className="rounded-3xl border border-rose-200/15 bg-[radial-gradient(ellipse_at_50%_0%,rgba(244,114,182,0.10),transparent_70%)] p-3">
            <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-rose-200/80">And this too</p>
            <TextField
              value={draft.right}
              onChange={(right) => setDraft((prev) => ({ ...prev, right }))}
              placeholder="The other side"
              label="The other side"
            />
          </div>
        </div>
        <TextArea
          value={draft.bridge}
          onChange={(bridge) => setDraft((prev) => ({ ...prev, bridge }))}
          minHeight={84}
          placeholder="What holds both without flattening either? (optional)"
          label="Bridge"
        />
      </div>
    </WidgetStage>
  );
}

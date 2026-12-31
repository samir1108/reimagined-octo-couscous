import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function LetterWriterWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ to: string; text: string }>(def.id, { to: "", text: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.to.trim() ? `to ${draft.to.trim()}` : "a letter"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ to: draft.to.trim(), text: draft.text.trim() });
            }}
            disabled={!draft.text.trim()}
            label="Keep the letter"
          />
        </>
      }
    >
      <div className="relative space-y-3 overflow-hidden rounded-3xl border border-rose-200/15 bg-[linear-gradient(180deg,rgba(254,205,211,0.08),rgba(254,205,211,0.015))] p-4 font-serif">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-20 rounded-full bg-[radial-gradient(ellipse,rgba(244,114,182,0.18),transparent_70%)] blur-2xl"
        />
        <p className="relative mb-1 text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">Letter</p>
        <TextField
          value={draft.to}
          onChange={(to) => setDraft((prev) => ({ ...prev, to }))}
          placeholder="Dear…"
          label="To"
        />
        <TextArea
          value={draft.text}
          onChange={(text) => setDraft((prev) => ({ ...prev, text }))}
          minHeight={144}
          placeholder="Say it simply. You do not have to send it."
          label="Letter body"
        />
      </div>
    </WidgetStage>
  );
}

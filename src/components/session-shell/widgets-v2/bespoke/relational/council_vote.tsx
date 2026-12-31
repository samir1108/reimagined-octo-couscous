import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";
import { ScaleRow, SectionLabel } from "../../primitives";

const OPTIONS = [
  { id: "a", label: "Path A", detail: "The first proposal" },
  { id: "b", label: "Path B", detail: "The second proposal" },
] as const;

export function CouncilVoteWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ option: string | null; confidence: number | null; note: string }>(def.id, {
    option: null,
    confidence: null,
    note: "",
  });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.option ? `${draft.option.toUpperCase()}${draft.confidence !== null ? ` · ${draft.confidence}/10` : ""}` : "cast your vote"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ option: draft.option, confidence: draft.confidence, note: draft.note.trim() });
            }}
            disabled={!draft.option || draft.confidence === null}
            label="Cast the vote"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Council options">
          {OPTIONS.map((option) => {
            const active = draft.option === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, option: option.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-3 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span className={cn("block text-sm", active ? "text-primary" : "text-foreground/90")}>{option.label}</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">{option.detail}</span>
              </button>
            );
          })}
        </div>
        <SectionLabel>How sure are you?</SectionLabel>
        <ScaleRow value={draft.confidence} onChange={(confidence) => setDraft((prev) => ({ ...prev, confidence }))} low="unsure" high="clear" />
        <TextArea
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          minHeight={72}
          placeholder="Why this way? (optional)"
          label="Vote note"
        />
      </div>
    </WidgetStage>
  );
}

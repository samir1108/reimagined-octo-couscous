import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const SOURCES = ["Sitting", "Walk", "Conversation", "Dream", "Reading"] as const;

export function InsightCaptureWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ insight: string; source: string | null }>(def.id, { insight: "", source: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.source ?? "where from?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ insight: draft.insight.trim(), source: draft.source });
            }}
            disabled={!draft.insight.trim()}
            label="Seal the insight"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] p-4">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          <TextArea
            value={draft.insight}
            onChange={(insight) => setDraft((prev) => ({ ...prev, insight }))}
            minHeight={100}
            placeholder="The one line you do not want to lose"
            label="Insight"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Insight source">
          {SOURCES.map((source) => {
            const active = draft.source === source;
            return (
              <button
                key={source}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, source }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {source}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

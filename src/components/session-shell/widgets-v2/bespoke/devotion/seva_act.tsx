import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const KINDS = ["Help", "Listen", "Give", "Clean", "Call"] as const;

export function SevaActWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ act: string; kind: string | null }>(def.id, { act: "", kind: null });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.kind ? draft.kind : "what kind of seva?"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ act: draft.act.trim(), kind: draft.kind });
            }}
            disabled={!draft.act.trim()}
            label="Offer the seva"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-primary/80">One small act of service</p>
          <TextField
            value={draft.act}
            onChange={(act) => setDraft((prev) => ({ ...prev, act }))}
            placeholder="Done today, not someday"
            label="Seva act"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Kind of seva">
          {KINDS.map((kind) => {
            const active = draft.kind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, kind }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {kind}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

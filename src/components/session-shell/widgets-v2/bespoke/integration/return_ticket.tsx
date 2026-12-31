import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const RETURNS = ["Tomorrow", "In 3 days", "Next week"] as const;

export function ReturnTicketWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ when: string; note: string }>(def.id, { when: "Tomorrow", note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            return {draft.when.toLowerCase()}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ when: draft.when, note: draft.note.trim() });
            }}
            label="Keep the ticket"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-[28px] border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] p-4">
          <span aria-hidden className="absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 border-l border-dashed border-border/40 sm:block" />
          <div className="relative grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">Admit one</p>
              <p className="mt-1 font-display text-lg tracking-tight text-foreground/95">Your next sitting</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] uppercase tracking-[0.26em] text-muted-foreground/70">Return</p>
              <p className="mt-1 font-display text-lg tracking-tight text-primary">{draft.when}</p>
            </div>
          </div>
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Return when">
          {RETURNS.map((when) => {
            const active = draft.when === when;
            return (
              <button
                key={when}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, when }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {when}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="A note to your future self (optional)"
          label="Return note"
        />
      </div>
    </WidgetStage>
  );
}

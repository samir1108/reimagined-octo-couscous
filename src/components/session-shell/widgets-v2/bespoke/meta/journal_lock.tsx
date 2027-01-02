import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const VISIBILITY = ["Private", "Shared", "Sealed"] as const;

export function JournalLockWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ visibility: string; note: string }>(def.id, { visibility: "Private", note: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.visibility.toLowerCase()}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ visibility: draft.visibility, note: draft.note.trim() });
            }}
            label="Lock the journal"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-32 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--primary)/0.14),transparent_70%)]">
          <span
            aria-hidden
            className="pointer-events-none absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
          />
          <div aria-hidden className="relative grid place-items-center gap-1">
            <span className="h-6 w-5 rounded-t-xl border-2 border-b-0 border-primary/60" />
            <span className="grid h-9 w-12 place-items-center rounded-lg border border-primary/50 bg-primary/10">
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.9)]" />
            </span>
          </div>
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Journal visibility">
          {VISIBILITY.map((option) => {
            const active = draft.visibility === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, visibility: option }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.note}
          onChange={(note) => setDraft((prev) => ({ ...prev, note }))}
          placeholder="What should stay between you and the page? (optional)"
          label="Privacy note"
        />
      </div>
    </WidgetStage>
  );
}

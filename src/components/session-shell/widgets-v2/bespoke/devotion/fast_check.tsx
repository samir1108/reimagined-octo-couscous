import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FASTS = ["Food", "Screens", "Speech", "Complaints", "Nothing today"] as const;

export function FastCheckWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ fast: string | null; why: string }>(def.id, { fast: null, why: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.fast ? draft.fast : "check in"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ fast: draft.fast, why: draft.why.trim() });
            }}
            disabled={!draft.fast}
            label="Set the fast"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex justify-center py-2">
          <div className="relative grid h-24 w-24 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_35%_30%,hsl(var(--primary)/0.32),transparent_70%)]">
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">What are you setting aside today?</p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Fast">
          {FASTS.map((fast) => {
            const active = draft.fast === fast;
            return (
              <button
                key={fast}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, fast }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {fast}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.why}
          onChange={(why) => setDraft((prev) => ({ ...prev, why }))}
          placeholder="Why this, today? (optional)"
          label="Fast reason"
        />
        <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
          Not medical advice. Eat, drink, and rest if your body needs it.
        </p>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const OPTIONS = [
  { id: "indulgence", label: "Indulgence" },
  { id: "austerity", label: "Austerity" },
  { id: "balance", label: "The middle way" },
] as const;
const CORRECT = "balance";

export function RecallQuizWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string | null>(def.id, null);
  const correct = picked === CORRECT;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked ? (correct ? "yes — that's it" : "not quite") : "recall"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ correct, picked });
            }}
            disabled={!correct}
            label="Mark the recall"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-5 text-center">
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">Recall</p>
          <p className="mt-1.5 font-display text-lg leading-relaxed text-foreground/95">
            Which path did the Buddha point to between indulgence and austerity?
          </p>
        </div>
        <div className="grid gap-2" role="group" aria-label="Recall options">
          {OPTIONS.map((option) => {
            const active = picked === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setPicked(option.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-4 py-3 text-left text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 text-foreground/80 hover:-translate-y-px hover:border-primary/35",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {picked && !correct ? (
          <p className="text-center text-[11px] italic text-muted-foreground">Try again — the answer is not the extremes.</p>
        ) : null}
        {correct ? (
          <p className="text-center text-[11px] italic text-primary/80">
            Yes. The middle way — not a compromise, a lived balance.
          </p>
        ) : null}
      </div>
    </WidgetStage>
  );
}

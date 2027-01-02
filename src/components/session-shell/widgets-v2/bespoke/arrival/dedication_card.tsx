import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FOR_WHOM = ["Myself", "Someone", "All beings"] as const;

export function DedicationCardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ forWhom: string; name: string }>(def.id, { forWhom: "Myself", name: "" });

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {draft.name.trim() ? `for ${draft.name.trim()}` : `for ${draft.forWhom.toLowerCase()}`}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ forWhom: draft.forWhom, name: draft.name.trim() });
            }}
            label="Offer it"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid min-h-[132px] place-items-center overflow-hidden rounded-[28px] border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)] px-5 py-6 text-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          <div className="relative space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.28em] text-muted-foreground/70">This sitting is offered</p>
            <p className="font-serif text-xl leading-relaxed text-foreground/95">
              {draft.name.trim() ? `for ${draft.name.trim()}` : `for ${draft.forWhom.toLowerCase()}`}
            </p>
          </div>
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Dedicate to">
          {FOR_WHOM.map((option) => {
            const active = draft.forWhom === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, forWhom: option }));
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
          value={draft.name}
          onChange={(name) => setDraft((prev) => ({ ...prev, name }))}
          placeholder="A name, if it is a person (optional)"
          label="Dedication name"
        />
      </div>
    </WidgetStage>
  );
}

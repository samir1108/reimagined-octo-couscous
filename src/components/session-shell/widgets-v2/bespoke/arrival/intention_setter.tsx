import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const SUGGESTIONS = ["Calm", "Clarity", "Presence", "Kindness", "Rest"] as const;

export function IntentionSetterWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [draft, setDraft] = useWidgetDraft<{ intention: string; picked: string | null }>(def.id, { intention: "", picked: null });
  const chosen = draft.intention.trim() || draft.picked || "";

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen || "one word is enough"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ intention: chosen });
            }}
            disabled={!chosen}
            label="Set the intention"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-3xl border border-primary/20 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.12),transparent_70%)] p-4 text-center">
          <p className="mb-2 font-serif text-lg text-foreground/95">What do you want to carry into this sitting?</p>
          <TextField
            value={draft.intention}
            onChange={(intention) => setDraft((prev) => ({ ...prev, intention }))}
            placeholder="One word or one line"
            label="Intention"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Or pick one">
          {SUGGESTIONS.map((suggestion) => {
            const active = draft.picked === suggestion && !draft.intention.trim();
            return (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, picked: prev.picked === suggestion ? null : suggestion }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {suggestion}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

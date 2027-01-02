import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const NOT_THIS = ["This body", "These thoughts", "These moods", "These roles", "This story"] as const;

export function IdentitySlipWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string[]>(def.id, []);

  const toggle = (value: string) => {
    hapticStep();
    setPicked((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {picked.length} {picked.length === 1 ? "layer" : "layers"} seen through
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ notThis: picked });
            }}
            disabled={picked.length === 0}
            label="Notice the space"
          />
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-center font-serif text-lg leading-relaxed text-foreground/95">
          If you are not these, what remains?
        </p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Not this">
          {NOT_THIS.map((item) => {
            const active = picked.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggle(item)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_20px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
        {picked.length > 0 ? (
          <p className="text-center text-[11px] italic text-primary/75">
            Not this, not that — what is here when you stop claiming?
          </p>
        ) : null}
      </div>
    </WidgetStage>
  );
}

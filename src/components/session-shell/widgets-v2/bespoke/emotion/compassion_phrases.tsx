import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PHRASES = [
  { id: "safe", text: "May you be safe" },
  { id: "well", text: "May you be well" },
  { id: "ease", text: "May you be at ease" },
  { id: "free", text: "May you be free from suffering" },
] as const;

export function CompassionPhrasesWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [phrase, setPhrase] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {phrase ? "Carry the phrase" : "Choose a phrase"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ phrase });
            }}
            disabled={!phrase}
            label="Take this phrase"
          />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Compassion phrases">
        {PHRASES.map((item) => {
          const active = phrase === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                hapticStep();
                setPhrase(item.id);
              }}
              aria-pressed={active}
              className={cn(
                "relative overflow-hidden rounded-3xl border px-4 py-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                active
                  ? "border-primary/55 bg-primary/[0.10] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                  : "border-border/35 bg-card/20 hover:-translate-y-px hover:border-primary/35",
              )}
            >
              {active && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
                />
              )}
              <span className="relative font-serif text-lg leading-relaxed text-foreground/95">{item.text}</span>
            </button>
          );
        })}
      </div>
    </WidgetStage>
  );
}

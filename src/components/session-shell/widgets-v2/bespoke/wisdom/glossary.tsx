import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const TERMS = [
  { term: "Dukkha", meaning: "The friction of clinging — not just pain, but the strain of holding on." },
  { term: "Anatta", meaning: "No fixed self. What you call 'I' is a process, not a thing." },
  { term: "Metta", meaning: "Friendliness. The wish that another be at ease, without conditions." },
  { term: "Vipassana", meaning: "Clear seeing. Noticing what is here without adding a story." },
  { term: "Sankhara", meaning: "The habits and formations that shape how we perceive and react." },
  { term: "Nirodha", meaning: "Cessation. The quieting of craving, and the ease that follows." },
] as const;

export function GlossaryWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [term, setTerm] = useWidgetDraft<string | null>(def.id, null);
  const chosen = TERMS.find((item) => item.term === term) ?? null;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.term : "pick a word"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ term });
            }}
            disabled={!term}
            label="Keep the word"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="min-h-[104px] rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)] px-4 py-4 text-center">
          {chosen ? (
            <>
              <p className="font-display text-lg text-foreground">{chosen.term}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{chosen.meaning}</p>
            </>
          ) : (
            <p className="grid h-full place-items-center text-[11px] uppercase tracking-[0.24em] text-muted-foreground/60">
              choose a word to open it
            </p>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Glossary">
          {TERMS.map((item) => {
            const active = term === item.term;
            return (
              <button
                key={item.term}
                type="button"
                onClick={() => {
                  hapticStep();
                  setTerm(item.term);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:-translate-y-px hover:border-primary/40 hover:text-foreground",
                )}
              >
                {item.term}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

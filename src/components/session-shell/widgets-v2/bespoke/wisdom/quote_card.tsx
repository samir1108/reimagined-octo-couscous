import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const FRAMES = [
  { id: "dawn", label: "Dawn", style: "linear-gradient(160deg, rgba(251,191,36,0.28), rgba(244,114,182,0.12))" },
  { id: "sea", label: "Sea", style: "linear-gradient(160deg, rgba(56,189,248,0.28), rgba(45,212,191,0.12))" },
  { id: "night", label: "Night", style: "linear-gradient(160deg, rgba(139,92,246,0.28), rgba(30,27,75,0.18))" },
] as const;

export function QuoteCardWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [frame, setFrame] = useWidgetDraft<string>(`${def.id}:frame`, "dawn");
  const chosen = FRAMES.find((item) => item.id === frame) ?? FRAMES[0];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen.label} frame
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(`${def.id}:frame`);
              session.complete({ quote: def.description, frame });
            }}
            label="Keep the quote"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div
          className="relative grid min-h-[190px] place-items-center overflow-hidden rounded-[28px] border border-border/35 px-5 py-7 text-center"
          style={{ background: chosen.style }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-[radial-gradient(ellipse,hsl(var(--primary)/0.2),transparent_70%)] blur-2xl"
          />
          <p className="relative font-serif text-2xl leading-relaxed text-foreground/95">{def.description}</p>
        </div>
        <div className="flex justify-center gap-2" role="group" aria-label="Frame">
          {FRAMES.map((item) => {
            const active = frame === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setFrame(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";

const VOWELS = [
  { id: "ah", label: "Ah", detail: "Open, wide", hz: 262 },
  { id: "oh", label: "Oh", detail: "Round, warm", hz: 294 },
  { id: "ee", label: "Ee", detail: "Bright, thin", hz: 330 },
  { id: "oo", label: "Oo", detail: "Deep, hollow", hz: 220 },
] as const;

export function ToningGuideWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string>(def.id, "ah");
  const chosen = VOWELS.find((item) => item.id === picked) ?? VOWELS[0];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen.label}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ vowel: picked });
            }}
            label="Keep the tone"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.14),transparent_70%)]">
          <span
            aria-hidden
            className="pointer-events-none absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.22),transparent_65%)] blur-2xl"
          />
          <p className="relative font-serif text-5xl text-foreground/95">{chosen.label}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Vowel">
          {VOWELS.map((item) => {
            const active = picked === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setPicked(item.id);
                  playTones([{ freq: item.hz, ms: 700, gain: 0.025 }]);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-3 py-2 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                )}
              >
                <span className="block text-sm">{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

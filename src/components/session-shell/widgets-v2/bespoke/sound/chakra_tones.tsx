import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";

const CHAKRAS = [
  { id: "root", label: "Root", hz: 396, color: "rgba(239,68,68,0.6)" },
  { id: "sacral", label: "Sacral", hz: 417, color: "rgba(251,146,60,0.6)" },
  { id: "solar", label: "Solar", hz: 528, color: "rgba(250,204,21,0.6)" },
  { id: "heart", label: "Heart", hz: 639, color: "rgba(52,211,153,0.6)" },
  { id: "throat", label: "Throat", hz: 741, color: "rgba(56,189,248,0.6)" },
  { id: "third", label: "Third Eye", hz: 852, color: "rgba(129,140,248,0.6)" },
  { id: "crown", label: "Crown", hz: 963, color: "rgba(167,139,250,0.6)" },
] as const;

export function ChakraTonesWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const [picked, setPicked] = useWidgetDraft<string>(def.id, "heart");
  const chosen = CHAKRAS.find((item) => item.id === picked) ?? CHAKRAS[3];

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen.label} · {chosen.hz} Hz
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ chakra: picked, hz: chosen.hz });
            }}
            label="Tone the chakra"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-card/20">
          <span
            aria-hidden
            className="pointer-events-none absolute h-28 w-28 rounded-full blur-2xl"
            style={{ background: `radial-gradient(circle, ${chosen.color}, transparent 70%)` }}
          />
          <button
            type="button"
            onClick={() => playTones([{ freq: chosen.hz, ms: 700, gain: 0.025 }])}
            className="relative grid h-20 w-20 place-items-center rounded-full border text-center text-[11px] text-foreground/90 transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            style={{ borderColor: chosen.color, background: `radial-gradient(circle, ${chosen.color}, transparent 75%)` }}
            aria-label={`Play ${chosen.hz} hertz`}
          >
            {chosen.hz}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Chakra">
          {CHAKRAS.map((item) => {
            const active = picked === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setPicked(item.id);
                  playTones([{ freq: item.hz, ms: 600, gain: 0.022 }]);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-1 py-2 text-center text-[10px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/10 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                <span aria-hidden className="mx-auto mb-1 block h-3 w-3 rounded-full" style={{ background: item.color }} />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";

const PADS = [
  { id: "low", label: "Low", freq: 196, tone: "rgba(56,189,248,0.4)" },
  { id: "mid", label: "Mid", freq: 262, tone: "rgba(52,211,153,0.4)" },
  { id: "high", label: "High", freq: 330, tone: "rgba(251,191,36,0.4)" },
  { id: "bell", label: "Bell", freq: 494, tone: "rgba(167,139,250,0.4)" },
] as const;

export function RhythmPadWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [hits, setHits] = useWidgetDraft<Record<string, number>>(def.id, {});
  const total = Object.values(hits).reduce((sum, value) => sum + value, 0);

  const tap = (id: string, freq: number) => {
    hapticStep();
    playTones([{ freq, ms: 240, gain: 0.03 }]);
    setHits((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {total} {total === 1 ? "beat" : "beats"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hits, total });
            }}
            label="Keep the rhythm"
          />
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {PADS.map((pad) => {
          const count = hits[pad.id] ?? 0;
          return (
            <motion.button
              key={pad.id}
              type="button"
              onClick={() => tap(pad.id, pad.freq)}
              whileTap={reduceMotion ? undefined : { scale: 0.94 }}
              aria-label={pad.label}
              className={cn(
                "relative grid h-28 place-items-center overflow-hidden rounded-3xl border border-border/35 bg-card/20 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              )}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{ background: `radial-gradient(circle at 50% 35%, ${pad.tone}, transparent 70%)` }}
              />
              <span className="relative grid gap-0.5">
                <span className="font-display text-lg tracking-tight text-foreground/95">{pad.label}</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">{count}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </WidgetStage>
  );
}

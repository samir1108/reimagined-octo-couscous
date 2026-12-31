import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";

const BEATS = [
  { id: "theta", label: "Theta", hz: 6, detail: "Deep, dreamy" },
  { id: "alpha", label: "Alpha", hz: 10, detail: "Calm alertness" },
  { id: "beta", label: "Beta", hz: 14, detail: "Bright focus" },
] as const;

export function BinauralPadWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [beat, setBeat] = useWidgetDraft<string>(def.id, "alpha");
  const chosen = BEATS.find((item) => item.id === beat) ?? BEATS[1];

  const preview = () => {
    playTones([
      { freq: 200, ms: 900, gain: 0.025 },
      { freq: 200 + chosen.hz, ms: 900, gain: 0.02 },
    ]);
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button variant="ghost" onClick={preview} className="rounded-full text-muted-foreground">
            Hear the beat
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ beat, hz: chosen.hz });
            }}
            label="Keep the pad"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_50%,hsl(var(--primary)/0.14),transparent_70%)]">
          <motion.span
            aria-hidden
            className="absolute h-16 w-16 rounded-full border border-primary/40"
            animate={reduceMotion ? undefined : { scale: [1, 1.6, 1], opacity: [0.6, 0.15, 0.6] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            aria-hidden
            className="absolute h-10 w-10 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.45),transparent_70%)]"
            animate={reduceMotion ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="relative text-center">
            <span className="block font-display text-3xl font-light tabular-nums text-foreground/95">{chosen.hz}</span>
            <span className="block text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">Hz beat</span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Beat">
          {BEATS.map((item) => {
            const active = beat === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setBeat(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-2.5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 text-foreground/80 hover:border-primary/35",
                )}
              >
                <span className="block text-[13px]">{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

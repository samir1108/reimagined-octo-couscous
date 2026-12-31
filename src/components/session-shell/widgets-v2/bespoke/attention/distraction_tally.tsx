import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function DistractionTallyWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useWidgetDraft<number>(def.id, 0);
  const ringSize = 180;
  const ringStroke = 4;
  const ringRadius = (ringSize - ringStroke) / 2;
  const ringLength = 2 * Math.PI * ringRadius;
  const target = 10;
  const ratio = Math.min(1, count / target);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => setCount(0)}
            className="rounded-full text-muted-foreground"
            disabled={count === 0}
          >
            Reset
          </Button>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ count });
            }}
            label="Seal the tally"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-col items-center gap-2 py-2">
          <div className="relative grid place-items-center">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_65%)] blur-xl"
            />
            <svg aria-hidden width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} className="absolute -rotate-90">
              <circle cx={ringSize / 2} cy={ringSize / 2} r={ringRadius} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={ringStroke} />
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth={ringStroke}
                strokeLinecap="round"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - ratio)}
                className="text-primary/85 transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
              />
            </svg>
            <motion.button
              type="button"
              onClick={() => {
                hapticStep();
                setCount((prev) => prev + 1);
              }}
              aria-label={`Count a distraction (${count})`}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-primary/30 bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.22),hsl(var(--primary)/0.05)_55%,transparent_78%)] text-center shadow-[inset_0_1px_0_hsl(var(--foreground)/0.1),0_22px_50px_-26px_hsl(var(--primary)/0.85)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span className="font-display text-4xl font-light tabular-nums tracking-tight text-foreground" aria-live="polite">
                {count}
              </span>
              <span className="mt-0.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">distracted</span>
            </motion.button>
          </div>
          <p className="text-[11px] text-muted-foreground">Notice, tap, return to the anchor. No judgment.</p>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-border/25"
          role="progressbar"
          aria-label="Distraction tally"
          aria-valuemin={0}
          aria-valuemax={target}
          aria-valuenow={Math.min(target, count)}
        >
          <div
            className="h-full rounded-full bg-primary/80 transition-all duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${ratio * 100}%`, boxShadow: "0 0 12px hsl(var(--primary)/0.5)" }}
          />
        </div>
        <p className={cn("text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground/60")}>
          every return is the practice
        </p>
      </div>
    </WidgetStage>
  );
}

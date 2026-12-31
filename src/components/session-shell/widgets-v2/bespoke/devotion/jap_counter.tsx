import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function JapCounterWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useWidgetDraft<number>(def.id, 0);
  const target = 108;
  const ratio = Math.min(1, count / target);
  const ringSize = 196;
  const stroke = 4;
  const radius = (ringSize - stroke) / 2;
  const length = 2 * Math.PI * radius;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {count} / {target}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ count });
            }}
            label="Seal the japa"
          />
        </>
      }
    >
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="relative grid place-items-center">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_65%)] blur-xl"
          />
          <svg aria-hidden width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} className="absolute -rotate-90">
            <circle cx={ringSize / 2} cy={ringSize / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={stroke} />
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={length}
              strokeDashoffset={length * (1 - ratio)}
              className="text-primary/85 transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
            />
          </svg>
          <motion.button
            type="button"
            onClick={() => {
              hapticStep();
              setCount((prev) => prev + 1);
            }}
            aria-label="Add one japa"
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-primary/30 bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.24),hsl(var(--primary)/0.05)_55%,transparent_78%)] text-center shadow-[inset_0_1px_0_hsl(0_0%_100%/0.1),0_24px_54px_-28px_hsl(var(--primary)/0.9)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute left-[24%] top-[16%] h-5 w-9 -rotate-[24deg] rounded-full bg-white/10 blur-md"
            />
            <span className="relative font-display text-5xl font-light tabular-nums tracking-tight text-foreground" aria-live="polite">
              {count}
            </span>
            <span className="absolute bottom-9 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">japa</span>
          </motion.button>
        </div>
        <p className="text-[11px] text-muted-foreground">One bead at a time. Let the mantra carry the mind.</p>
      </div>
    </WidgetStage>
  );
}

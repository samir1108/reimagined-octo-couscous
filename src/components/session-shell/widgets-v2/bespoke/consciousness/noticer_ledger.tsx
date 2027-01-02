import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

export function NoticerLedgerWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useWidgetDraft<number>(def.id, 0);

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
              session.complete({ noticed: count });
            }}
            label="Keep the ledger"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-col items-center gap-2 py-2">
          <motion.button
            type="button"
            onClick={() => {
              hapticStep();
              setCount((prev) => prev + 1);
            }}
            aria-label="Notice one moment"
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            className="relative grid h-40 w-40 place-items-center rounded-full border border-primary/30 bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.24),hsl(var(--primary)/0.05)_55%,transparent_78%)] text-center shadow-[inset_0_1px_0_hsl(0_0%_100%/0.1),0_24px_54px_-28px_hsl(var(--primary)/0.9)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-2 rounded-full opacity-60 blur-xl"
              style={{ background: "radial-gradient(circle, hsl(var(--primary)/0.2), transparent 70%)" }}
            />
            <span className="relative font-display text-5xl font-light tabular-nums tracking-tight text-foreground" aria-live="polite">
              {count}
            </span>
            <span className="absolute bottom-9 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">noticed</span>
          </motion.button>
          <p className="text-center text-[11px] text-muted-foreground">
            Tap each time you catch presence. Every tap is a return.
          </p>
        </div>
      </div>
    </WidgetStage>
  );
}

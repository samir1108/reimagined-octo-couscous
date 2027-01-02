import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const CHOICES = [
  { id: "pause", label: "Pause here", detail: "Hold the seat, keep the thread", art: "radial-gradient(circle at 35% 30%, rgba(56,189,248,0.42), transparent 70%)" },
  { id: "leave", label: "Leave softly", detail: "End without ceremony", art: "radial-gradient(circle at 35% 30%, rgba(244,114,182,0.38), transparent 70%)" },
] as const;

export function PauseExitWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [choice, setChoice] = useWidgetDraft<string | null>(def.id, null);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {choice === "leave" ? "leaving softly" : choice === "pause" ? "paused" : "no rush"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ choice });
            }}
            disabled={!choice}
            label="Seal the choice"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex justify-center py-2">
          <motion.div
            aria-hidden
            className="relative grid h-24 w-24 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_40%_32%,hsl(var(--primary)/0.34),transparent_72%)]"
            animate={reduceMotion ? undefined : { scale: [1, 1.05, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
          </motion.div>
        </div>
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          Either way is allowed. There is no wrong door.
        </p>
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Pause or leave">
          {CHOICES.map((item) => {
            const active = choice === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setChoice(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]",
                  active
                    ? "border-primary/55 bg-primary/[0.08] shadow-[0_16px_36px_-24px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/20 hover:border-primary/35",
                )}
              >
                <span aria-hidden className="mx-auto mb-2 block h-12 w-12 rounded-full" style={{ background: item.art }} />
                <span className={cn("block text-center text-sm", active ? "text-primary" : "text-foreground/90")}>{item.label}</span>
                <span className="mt-0.5 block text-center text-[11px] text-muted-foreground">{item.detail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

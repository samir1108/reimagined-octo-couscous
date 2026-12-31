import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const STATES = [
  { id: "here", label: "Still here", reply: "Good. Stay a little longer." },
  { id: "planning", label: "Planning", reply: "Seen. Let it wait." },
  { id: "remembering", label: "Remembering", reply: "Seen. The past can rest." },
  { id: "restless", label: "Restless", reply: "Seen. Breathe out slower." },
  { id: "sleepy", label: "Sleepy", reply: "Seen. Sit a little taller." },
] as const;

export function WanderingCheckWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [state, setState] = useWidgetDraft<string | null>(def.id, null);
  const chosen = STATES.find((item) => item.id === state) ?? null;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {chosen ? chosen.label : "Check in"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ state });
            }}
            disabled={!state}
            label="Come back"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex justify-center py-1">
          <motion.div
            aria-hidden
            className="relative grid h-28 w-28 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_36%_30%,hsl(var(--primary)/0.34),transparent_72%)]"
            animate={reduceMotion ? undefined : { scale: [1, 1.05, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_hsl(var(--primary)/0.85)]" />
          </motion.div>
        </div>

        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          {chosen ? chosen.reply : "No judgment. Just notice where the mind went."}
        </p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Where did attention go">
          {STATES.map((item) => {
            const active = state === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setState(item.id);
                }}
                aria-pressed={active}
                className={cn(
                  "relative overflow-hidden rounded-2xl border px-3 py-3 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.97]",
                  active
                    ? "border-primary/55 bg-primary/[0.12] text-primary shadow-[0_12px_28px_-22px_hsl(var(--primary)/0.95)]"
                    : "border-border/35 bg-card/25 text-foreground/80 hover:-translate-y-px hover:border-primary/35 hover:text-foreground",
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

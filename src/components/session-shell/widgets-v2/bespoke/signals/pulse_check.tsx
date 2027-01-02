import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const STATES = ["Resting", "After walking", "After sitting"] as const;

export function PulseCheckWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ bpm: string; state: string | null }>(def.id, { bpm: "", state: null });
  const bpm = Number(draft.bpm);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {bpm > 0 ? `${bpm} bpm` : "pulse check"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ bpm, state: draft.state });
            }}
            disabled={!Number.isFinite(bpm) || bpm <= 0}
            label="Record the pulse"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid h-36 place-items-center overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_50%_50%,rgba(244,63,94,0.16),transparent_70%)]">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.3),transparent 65%)] blur-2xl"
            animate={reduceMotion ? undefined : { opacity: [0.5, 0.95, 0.5], scale: [0.94, 1.06, 0.94] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden
            className="relative grid h-16 w-16 place-items-center rounded-full border border-rose-200/30 bg-[radial-gradient(circle_at_40%_32%,rgba(244,63,94,0.45),transparent 72%)]"
            animate={reduceMotion ? undefined : { scale: [1, 1.16, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="h-2 w-2 rounded-full bg-rose-200 shadow-[0_0_18px_rgba(244,63,94,0.8)]" />
          </motion.div>
        </div>
        <div className="rounded-3xl border border-border/30 bg-card/20 p-3">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.26em] text-muted-foreground">Beats per minute</p>
          <TextField
            value={draft.bpm}
            onChange={(value) => setDraft((prev) => ({ ...prev, bpm: value.replace(/[^0-9]/g, "").slice(0, 3) }))}
            placeholder="e.g. 62"
            label="Pulse"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Condition">
          {STATES.map((state) => {
            const active = draft.state === state;
            return (
              <button
                key={state}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, state }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {state}
              </button>
            );
          })}
        </div>
      </div>
    </WidgetStage>
  );
}

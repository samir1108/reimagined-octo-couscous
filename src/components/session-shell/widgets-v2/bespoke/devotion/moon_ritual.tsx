import { motion, useReducedMotion } from "framer-motion";
import { PrimarySeal, TextField } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep } from "../../kit/feedback";

const PHASES = [
  { id: "new", label: "New moon", art: "radial-gradient(circle at 50% 50%, rgba(30,41,59,0.9), rgba(15,23,42,0.9))" },
  { id: "waxing", label: "Waxing", art: "radial-gradient(circle at 70% 50%, rgba(226,232,240,0.85), rgba(30,41,59,0.9) 60%)" },
  { id: "full", label: "Full moon", art: "radial-gradient(circle at 40% 40%, rgba(248,250,252,0.95), rgba(148,163,184,0.4) 70%)" },
  { id: "waning", label: "Waning", art: "radial-gradient(circle at 30% 50%, rgba(226,232,240,0.85), rgba(30,41,59,0.9) 60%)" },
] as const;

export function MoonRitualWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useWidgetDraft<{ phase: string; intention: string }>(def.id, { phase: "full", intention: "" });
  const chosen = PHASES.find((item) => item.id === draft.phase) ?? PHASES[2];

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
              session.complete({ phase: draft.phase, intention: draft.intention.trim() });
            }}
            label="Set the intention"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative flex justify-center py-3">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(226,232,240,0.18),transparent_65%)] blur-2xl"
            animate={reduceMotion ? undefined : { opacity: [0.55, 0.95, 0.55] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <div
            className="relative h-32 w-32 rounded-full border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_20px_50px_-26px_rgba(226,232,240,0.5)]"
            style={{ background: chosen.art }}
          />
        </div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Moon phase">
          {PHASES.map((phase) => {
            const active = draft.phase === phase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => {
                  hapticStep();
                  setDraft((prev) => ({ ...prev, phase: phase.id }));
                }}
                aria-pressed={active}
                className={cn(
                  "rounded-2xl border px-2 py-2 text-[11px] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]"
                    : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40",
                )}
              >
                {phase.label}
              </button>
            );
          })}
        </div>
        <TextField
          value={draft.intention}
          onChange={(intention) => setDraft((prev) => ({ ...prev, intention }))}
          placeholder="What do you plant under this moon?"
          label="Moon intention"
        />
      </div>
    </WidgetStage>
  );
}

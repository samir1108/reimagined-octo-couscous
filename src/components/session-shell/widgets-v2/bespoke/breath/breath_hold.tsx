import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticPhase, hapticSeal } from "../../kit/feedback";

const PHASES = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold gently", seconds: 7 },
  { key: "exhale", label: "Exhale", seconds: 8 },
] as const;

const ROUND_CHOICES = [2, 3, 5] as const;

export function BreathHoldWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const cycle = useMemo(() => PHASES.reduce((sum, phase) => sum + phase.seconds, 0), []);
  const [roundsTarget, setRoundsTarget] = useWidgetDraft<number>(`${def.id}:rounds`, 3);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const baseRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<string | null>(null);

  const total = Math.max(60, def.seconds);
  const roundsDone = Math.floor(elapsed / cycle);
  const done = roundsDone >= roundsTarget;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) return;
      const next = Math.min(total, Math.floor(baseRef.current + (Date.now() - startedAt) / 1000));
      setElapsed(next);
      if (next >= total || Math.floor(next / cycle) >= roundsTarget) {
        baseRef.current = next;
        startedAtRef.current = null;
        setRunning(false);
        hapticSeal();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running, total, cycle, roundsTarget]);

  const position = elapsed % cycle;
  const phase = PHASES.find((item, index) => {
    const start = PHASES.slice(0, index).reduce((sum, p) => sum + p.seconds, 0);
    return position < start + item.seconds;
  }) ?? PHASES[0];
  const phaseStart = PHASES.slice(0, PHASES.indexOf(phase)).reduce((sum, p) => sum + p.seconds, 0);
  const remaining = Math.max(1, Math.ceil(phaseStart + phase.seconds - position));

  useEffect(() => {
    if (!running) {
      lastPhaseRef.current = null;
      return;
    }
    if (lastPhaseRef.current !== phase.key) {
      lastPhaseRef.current = phase.key;
      hapticPhase();
    }
  }, [running, phase.key]);

  const toggle = () => {
    if (running) {
      const startedAt = startedAtRef.current;
      if (startedAt !== null) baseRef.current = Math.min(total, baseRef.current + (Date.now() - startedAt) / 1000);
      startedAtRef.current = null;
      setElapsed(Math.floor(baseRef.current));
      setRunning(false);
      return;
    }
    if (baseRef.current >= total || done) {
      baseRef.current = 0;
      setElapsed(0);
    }
    startedAtRef.current = Date.now();
    setRunning(true);
  };

  const finish = () => {
    if (startedAtRef.current !== null) {
      baseRef.current = Math.min(total, baseRef.current + (Date.now() - startedAtRef.current) / 1000);
    }
    startedAtRef.current = null;
    setRunning(false);
    clearWidgetDraft(`${def.id}:rounds`);
    hapticSeal();
    session.complete({ seconds: Math.floor(baseRef.current), rounds: roundsDone, pattern: "4-7-8" });
  };

  const scale = reduceMotion ? 1 : running ? (phase.key === "inhale" ? 1.14 : phase.key === "exhale" ? 0.86 : 1.02) : 1;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {roundsDone} / {roundsTarget} rounds
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={toggle} className="rounded-full">
              {running ? "Pause" : elapsed > 0 && !done ? "Resume" : "Begin hold"}
            </Button>
            <PrimarySeal onClick={finish} label={done ? "Complete" : "Finish early"} />
          </div>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Rounds">
          {ROUND_CHOICES.map((rounds) => {
            const active = roundsTarget === rounds;
            return (
              <button
                key={rounds}
                type="button"
                onClick={() => {
                  if (running) return;
                  setRoundsTarget(rounds);
                }}
                disabled={running}
                aria-pressed={active}
                className={cn(
                  "h-11 rounded-2xl border text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95 disabled:opacity-60",
                  active
                    ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                    : "border-border/35 bg-card/25 text-foreground/75 hover:border-primary/40",
                )}
              >
                {rounds} rounds
              </button>
            );
          })}
        </div>

        <div className="relative grid place-items-center py-3">
          <span
            aria-hidden
            className="pointer-events-none absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.20),transparent_64%)] blur-2xl"
          />
          <motion.div
            aria-hidden
            className="relative grid h-56 w-56 place-items-center rounded-full border border-primary/25 bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.40),hsl(var(--primary)/0.10)_48%,transparent_74%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-18px_44px_-20px_hsl(var(--primary)/0.45),0_30px_80px_-34px_hsl(var(--primary)/0.8)]"
            animate={{ scale }}
            transition={{ duration: reduceMotion ? 0 : phase.seconds, ease: "easeInOut" }}
          >
            <span className="pointer-events-none absolute inset-4 rounded-full border border-white/[0.07]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.32em] text-foreground/85">
              {running ? phase.label : done ? "Complete" : "Ready"}
            </span>
            {running ? (
              <span className="mt-1 font-display text-4xl font-light tabular-nums text-foreground/95">{remaining}</span>
            ) : null}
          </motion.div>
        </div>

        <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
          Never force a hold. Come out early whenever you need.
        </p>

        <p className="sr-only" role="status" aria-live="polite">
          {running ? `Breath phase: ${phase.label}. ${roundsDone} of ${roundsTarget} rounds finished.` : "Hold practice ready."}
        </p>

        <div
          className="h-1.5 overflow-hidden rounded-full bg-border/25"
          role="progressbar"
          aria-label="Hold progress"
          aria-valuemin={0}
          aria-valuemax={roundsTarget}
          aria-valuenow={Math.min(roundsTarget, roundsDone)}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out motion-reduce:transition-none"
            style={{
              width: `${Math.min(100, (roundsDone / roundsTarget) * 100)}%`,
              background: "linear-gradient(90deg, hsl(var(--primary)/0.45), hsl(var(--primary)/0.9))",
              boxShadow: "0 0 12px hsl(var(--primary)/0.5)",
            }}
          />
        </div>
      </div>
    </WidgetStage>
  );
}

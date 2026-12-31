import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticPhase, hapticSeal } from "../../kit/feedback";

export type PatternPhase = {
  key: "inhale" | "hold" | "exhale" | "rest";
  label: string;
  seconds: number;
};

function phaseAt(elapsed: number, phases: readonly PatternPhase[], cycle: number) {
  const position = cycle > 0 ? elapsed % cycle : 0;
  let acc = 0;
  for (let index = 0; index < phases.length; index += 1) {
    const phase = phases[index];
    if (position < acc + phase.seconds) {
      return { phase, index, remaining: Math.max(1, Math.ceil(acc + phase.seconds - position)) };
    }
    acc += phase.seconds;
  }
  return { phase: phases[0], index: 0, remaining: phases[0]?.seconds ?? 4 };
}

function phaseScale(key: PatternPhase["key"]): number {
  if (key === "inhale") return 1.16;
  if (key === "hold") return 1.06;
  if (key === "exhale") return 0.84;
  return 0.9;
}

function phaseTint(key: PatternPhase["key"]) {
  if (key === "inhale") return "text-sky-200";
  if (key === "exhale") return "text-emerald-200";
  if (key === "hold") return "text-amber-100";
  return "text-violet-200";
}

export function PatternBreath({
  def,
  emit,
  compact,
  phases,
  title,
  detail,
  note,
}: WidgetProps & {
  phases: readonly PatternPhase[];
  title: string;
  detail: string;
  note?: string;
}) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const cycle = useMemo(() => phases.reduce((sum, phase) => sum + phase.seconds, 0), [phases]);
  const total = Math.max(60, def.seconds);

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const baseRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) return;
      const next = Math.min(total, Math.floor(baseRef.current + (Date.now() - startedAt) / 1000));
      setElapsed(next);
      if (next >= total) {
        baseRef.current = total;
        startedAtRef.current = null;
        setElapsed(total);
        setRunning(false);
        hapticSeal();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running, total]);

  const { phase, index, remaining } = phaseAt(elapsed, phases, cycle);
  const cycles = cycle > 0 ? Math.floor(elapsed / cycle) : 0;
  const progress = Math.min(1, elapsed / total);

  useEffect(() => {
    if (!running) {
      lastPhaseRef.current = null;
      return;
    }
    const key = `${phase.key}:${index}`;
    if (lastPhaseRef.current !== key) {
      lastPhaseRef.current = key;
      hapticPhase();
    }
  }, [running, phase.key, index]);

  const pause = () => {
    const startedAt = startedAtRef.current;
    if (startedAt !== null) baseRef.current = Math.min(total, baseRef.current + (Date.now() - startedAt) / 1000);
    startedAtRef.current = null;
    setElapsed(Math.floor(baseRef.current));
    setRunning(false);
  };

  const toggle = () => {
    if (running) {
      pause();
      return;
    }
    if (baseRef.current >= total) {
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
    clearWidgetDraft(def.id);
    hapticSeal();
    session.complete({ seconds: total, pattern: detail, cycles });
  };

  const scale = reduceMotion ? 1 : running ? phaseScale(phase.key) : 1;
  const size = compact ? 176 : 232;
  const ringStroke = 5;
  const ringRadius = (size - ringStroke * 2) / 2;
  const ringLength = 2 * Math.PI * ringRadius;

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {title} · {detail}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" onClick={toggle} className="rounded-full">
              {running ? "Pause" : elapsed >= total ? "Begin again" : elapsed ? "Resume" : "Begin breathing"}
            </Button>
            <PrimarySeal onClick={finish} label={elapsed >= total ? "Complete" : "Finish early"} />
          </div>
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative grid place-items-center py-2">
          <div className="relative grid place-items-center" style={{ width: size + 48, height: size + 48 }}>
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.20),transparent_64%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.04, 0.96] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <svg aria-hidden width={size + 20} height={size + 20} viewBox={`0 0 ${size + 20} ${size + 20}`} className="absolute -rotate-90">
              <circle cx={(size + 20) / 2} cy={(size + 20) / 2} r={ringRadius} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={ringStroke} />
              <circle
                cx={(size + 20) / 2}
                cy={(size + 20) / 2}
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth={ringStroke}
                strokeLinecap="round"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - progress)}
                className="text-primary/80 transition-[stroke-dashoffset] duration-300 ease-linear motion-reduce:transition-none"
              />
            </svg>
            <motion.div
              aria-hidden
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.42),hsl(var(--primary)/0.12)_46%,transparent_72%)]",
              )}
              style={{
                width: size,
                height: size,
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -18px 44px -20px hsl(var(--primary)/0.45), 0 30px 80px -32px hsl(var(--primary)/0.8)",
              }}
              animate={{ scale }}
              transition={{ duration: reduceMotion ? 0 : phase.seconds, ease: "easeInOut" }}
            >
              <span aria-hidden className="pointer-events-none absolute inset-[16px] rounded-full border border-white/[0.07]" />
              <span aria-hidden className="pointer-events-none absolute left-[22%] top-[17%] h-8 w-14 -rotate-[24deg] rounded-full bg-white/10 blur-lg" />
              <span className={cn("relative text-[11px] font-medium uppercase tracking-[0.32em]", phaseTint(running ? phase.key : "rest"))}>
                {running ? phase.label : "Ready"}
              </span>
              {running ? (
                <span className="relative font-display text-4xl font-light tabular-nums tracking-tight text-foreground/95">{remaining}</span>
              ) : (
                <span className="relative max-w-[8rem] text-center text-[11px] leading-relaxed text-foreground/55">
                  {elapsed >= total ? "Complete" : detail}
                </span>
              )}
            </motion.div>
          </div>
        </div>

        {note ? (
          <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
            {note}
          </p>
        ) : null}

        <p className="sr-only" role="status" aria-live="polite">
          {running ? `Breath phase: ${phase.label}. ${cycles} cycles finished.` : `${title} ready.`}
        </p>

        <div className="flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
          <span>
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} / {Math.floor(total / 60)} min
          </span>
          <span>{cycles} {cycles === 1 ? "cycle" : "cycles"}</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-border/25"
          role="progressbar"
          aria-label="Breathing progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out motion-reduce:transition-none"
            style={{
              width: `${progress * 100}%`,
              background: "linear-gradient(90deg, hsl(var(--primary)/0.45), hsl(var(--primary)/0.9))",
              boxShadow: "0 0 12px hsl(var(--primary)/0.5)",
            }}
          />
        </div>
      </div>
    </WidgetStage>
  );
}

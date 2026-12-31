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
import { BREATH_PATTERNS, type BreathPhase } from "../../primitives";

function phaseAt(elapsed: number, phases: readonly BreathPhase[], cycle: number) {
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

function phaseScale(phase: BreathPhase["key"]): number {
  if (phase === "inhale") return 1.16;
  if (phase === "hold") return 1.06;
  if (phase === "exhale") return 0.84;
  return 0.9;
}

function phaseTone(phase: BreathPhase["key"]) {
  if (phase === "inhale") {
    return {
      ring: "border-sky-300/40",
      glow: "0 30px 80px -30px rgba(56,189,248,0.85)",
      tint: "text-sky-200",
    };
  }
  if (phase === "exhale") {
    return {
      ring: "border-emerald-300/35",
      glow: "0 30px 80px -34px rgba(52,211,153,0.7)",
      tint: "text-emerald-200",
    };
  }
  if (phase === "hold") {
    return {
      ring: "border-amber-200/35",
      glow: "0 26px 70px -32px rgba(251,191,36,0.65)",
      tint: "text-amber-100",
    };
  }
  return {
    ring: "border-violet-300/30",
    glow: "0 24px 60px -32px rgba(167,139,250,0.55)",
    tint: "text-violet-200",
  };
}

export function BreathOrbWidget({ def, emit, compact }: WidgetProps) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const [choice, setChoice] = useWidgetDraft<string>(`${def.id}:pattern`, "calm");
  const entry = BREATH_PATTERNS[choice] ?? BREATH_PATTERNS.calm;
  const phases = entry.phases;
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
    if (startedAt !== null) {
      baseRef.current = Math.min(total, baseRef.current + (Date.now() - startedAt) / 1000);
    }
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
    clearWidgetDraft(`${def.id}:pattern`);
    hapticSeal();
    session.complete({ seconds: total, pattern: choice, cycles });
  };

  const selectPattern = (id: string) => {
    if (running) return;
    setChoice(id);
    baseRef.current = 0;
    startedAtRef.current = null;
    setElapsed(0);
  };

  const scale = reduceMotion ? 1 : running ? phaseScale(phase.key) : 1;
  const tone = phaseTone(running ? phase.key : "rest");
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
            {cycles} {cycles === 1 ? "cycle" : "cycles"} · {entry.detail}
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
        {!compact && (
          <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Breath pattern">
            {Object.entries(BREATH_PATTERNS).map(([id, pattern]) => {
              const active = choice === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectPattern(id)}
                  disabled={running}
                  aria-pressed={active}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
                    active
                      ? "border-primary/55 bg-primary/[0.12] shadow-[0_14px_32px_-22px_hsl(var(--primary)/0.95)]"
                      : "border-border/35 bg-card/25 hover:-translate-y-px hover:border-primary/35",
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.28),transparent_70%)] blur-md"
                    />
                  )}
                  <span className="relative flex items-center justify-between gap-2">
                    <span className="text-sm text-foreground/90">{pattern.label}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "h-2 w-2 rounded-full border transition-all",
                        active ? "border-primary/80 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" : "border-border/60",
                      )}
                    />
                  </span>
                  <span className="relative mt-0.5 block text-[11px] tracking-[0.08em] text-muted-foreground">{pattern.detail}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="relative grid place-items-center py-2">
          <div className="relative grid place-items-center" style={{ width: size + 56, height: size + 56 }}>
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.20),transparent_64%)] blur-2xl"
              animate={reduceMotion ? undefined : { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.04, 0.96] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <svg
              aria-hidden
              width={size + 28}
              height={size + 28}
              viewBox={`0 0 ${size + 28} ${size + 28}`}
              className="absolute -rotate-90"
            >
              <circle
                cx={(size + 28) / 2}
                cy={(size + 28) / 2}
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.1}
                strokeWidth={ringStroke}
              />
              <circle
                cx={(size + 28) / 2}
                cy={(size + 28) / 2}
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
                "relative flex flex-col items-center justify-center gap-1 rounded-full border bg-[radial-gradient(circle_at_35%_28%,hsl(var(--primary)/0.42),hsl(var(--primary)/0.12)_46%,transparent_72%)]",
                tone.ring,
              )}
              style={{ width: size, height: size, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -18px 44px -20px hsl(var(--primary)/0.45), ${tone.glow}` }}
              animate={{ scale }}
              transition={{ duration: reduceMotion ? 0 : phase.seconds, ease: "easeInOut" }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-[16px] rounded-full border border-white/[0.07]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute left-[22%] top-[17%] h-8 w-14 -rotate-[24deg] rounded-full bg-white/10 blur-lg"
              />
              <span className={cn("relative text-[11px] font-medium uppercase tracking-[0.32em]", tone.tint)}>
                {running ? phase.label : "Ready"}
              </span>
              {running ? (
                <span className="relative font-display text-4xl font-light tabular-nums tracking-tight text-foreground/95">
                  {remaining}
                </span>
              ) : (
                <span className="relative max-w-[8rem] text-center text-[11px] leading-relaxed text-foreground/55">
                  {elapsed >= total ? "Complete" : "Follow the orb"}
                </span>
              )}
            </motion.div>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {running ? `Breath phase: ${phase.label}. ${cycles} cycles finished.` : "Breathing practice ready."}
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

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { PrimarySeal, TimerRing } from "@/components/session-shell/kit/atoms";
import { cn } from "@/lib/utils";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal, hapticStep, playTones } from "../../kit/feedback";
import { WaveformMeter } from "../../primitives";

export type TimedVariant = "ring" | "sky" | "wave" | "gaze" | "sway" | "walk";

function clock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

/**
 * Shared timed-practice stage with four bespoke visuals. The widget owns the
 * timer; the variant only changes the stage art so each practice feels its own.
 */
export function TimedPractice({
  def,
  emit,
  compact,
  variant,
  title,
  detail,
  presets,
  note,
  extra,
  bellEvery,
}: WidgetProps & {
  variant: TimedVariant;
  title?: string;
  detail?: string;
  presets?: readonly number[];
  note?: string;
  extra?: Record<string, unknown>;
  bellEvery?: number;
}) {
  const session = useWidgetSession(emit);
  const reduceMotion = useReducedMotion();
  const defaultSeconds = Math.max(60, def.seconds || 300);
  const defaultMinutes = Math.round(defaultSeconds / 60);
  const [minutes, setMinutes] = useWidgetDraft<number>(`${def.id}:minutes`, defaultMinutes);
  const total = useMemo(() => Math.max(60, (presets?.includes(minutes) ? minutes : defaultMinutes) * 60), [minutes, presets, defaultMinutes]);

  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const lastBellRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const next = Math.min(total, Math.floor((Date.now() - startRef.current) / 1000));
      setElapsed(next);
      if (bellEvery && bellEvery > 0) {
        const bells = Math.floor(next / bellEvery);
        if (bells > lastBellRef.current) {
          lastBellRef.current = bells;
          hapticStep();
          playTones([{ freq: 528, ms: 900, gain: 0.03 }]);
        }
      }
      if (next >= total) {
        setRunning(false);
        setFinished(true);
        clearWidgetDraft(`${def.id}:minutes`);
        hapticSeal();
        session.complete({ seconds: total, ...extra });
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, total, def.id, session, extra, bellEvery]);

  const toggle = () => {
    if (running) {
      setRunning(false);
      return;
    }
    if (elapsed >= total) {
      setElapsed(0);
      setFinished(false);
      lastBellRef.current = 0;
    }
    startRef.current = Date.now() - elapsed * 1000;
    setRunning(true);
  };

  const finish = () => {
    setRunning(false);
    clearWidgetDraft(`${def.id}:minutes`);
    hapticSeal();
    session.complete({ seconds: elapsed, ...extra });
  };

  const reset = () => {
    setRunning(false);
    setElapsed(0);
    setFinished(false);
    lastBellRef.current = 0;
  };

  const progress = Math.min(1, elapsed / total);
  const remaining = Math.max(0, total - elapsed);

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {clock(elapsed)} / {clock(total)}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" onClick={reset} className="rounded-full text-muted-foreground" disabled={elapsed === 0 && !running}>
              Reset
            </Button>
            <Button variant="ghost" onClick={toggle} className="rounded-full">
              {running ? "Pause" : finished || elapsed >= total ? "Begin again" : elapsed ? "Resume" : "Begin"}
            </Button>
            <PrimarySeal onClick={finish} label={finished || elapsed >= total ? "Complete" : "Finish early"} />
          </div>
        </>
      }
    >
      <div className="space-y-3">
        {title ? (
          <div className="text-center">
            <p className="font-display text-xl tracking-tight text-foreground/95">{title}</p>
            {detail ? <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">{detail}</p> : null}
          </div>
        ) : null}

        {presets && presets.length > 0 ? (
          <div className="flex justify-center gap-2" role="group" aria-label="Duration">
            {presets.map((preset) => {
              const active = minutes === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    if (running) return;
                    hapticStep();
                    setMinutes(preset);
                    setElapsed(0);
                    setFinished(false);
                  }}
                  disabled={running}
                  aria-pressed={active}
                  className={cn(
                    "h-9 rounded-full border px-4 text-xs font-medium tabular-nums transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95 disabled:opacity-60",
                    active
                      ? "border-primary/55 bg-primary/15 text-primary shadow-[0_0_18px_-6px_hsl(var(--primary)/0.85)]"
                      : "border-border/35 bg-card/25 text-foreground/75 hover:border-primary/40",
                  )}
                >
                  {preset} min
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="relative grid place-items-center py-3">
          {variant === "ring" ? (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute h-64 w-64 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_64%)] blur-2xl"
              />
              <TimerRing progress={progress} size={compact ? 188 : 224} label={clock(remaining)} />
            </>
          ) : null}

          {variant === "sky" ? (
            <div className="relative grid h-60 w-full max-w-sm place-items-center overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_120%,hsl(var(--primary)/0.28),transparent_65%)]">
              {Array.from({ length: 18 }, (_, star) => (
                <motion.span
                  key={star}
                  aria-hidden
                  className="absolute h-1 w-1 rounded-full bg-white/50"
                  style={{ left: `${(star * 37) % 94 + 3}%`, top: `${(star * 53) % 70 + 6}%` }}
                  animate={reduceMotion ? undefined : { opacity: [0.15, 0.75, 0.15] }}
                  transition={{ duration: 4 + (star % 5), repeat: Infinity, ease: "easeInOut", delay: star * 0.2 }}
                />
              ))}
              <div className="relative grid place-items-center rounded-full border border-primary/20 bg-background/40 px-8 py-6 shadow-[inset_0_1px_0_hsl(0_0%_100%/0.08)] backdrop-blur-sm">
                <span className="font-display text-4xl font-light tabular-nums tracking-tight text-foreground/95">{clock(remaining)}</span>
                <span className="mt-0.5 text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
                  {running ? "Resting open" : finished ? "Complete" : "Open awareness"}
                </span>
              </div>
            </div>
          ) : null}

          {variant === "wave" ? (
            <div className="relative flex w-full max-w-sm flex-col items-center gap-3 overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-4 py-7">
              <WaveformMeter active={running} bars={28} />
              <span className="font-display text-3xl font-light tabular-nums tracking-tight text-foreground/95">{clock(remaining)}</span>
              <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
                {running ? "Listening" : finished ? "Complete" : "Sound field"}
              </span>
            </div>
          ) : null}

          {variant === "gaze" ? (
            <div className="relative grid place-items-center">
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.18),transparent_62%)] blur-2xl"
              />
              <TimerRing progress={progress} size={compact ? 176 : 204} label="" />
              <div aria-hidden className="absolute grid h-24 w-24 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.45),transparent_65%)]">
                <motion.span
                  className="h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_22px_hsl(var(--primary)/0.85)]"
                  animate={running && !reduceMotion ? { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] } : undefined}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
              <span className="absolute bottom-0 text-[11px] tabular-nums text-muted-foreground">{clock(remaining)}</span>
            </div>
          ) : null}

          {variant === "sway" ? (
            <div className="relative grid h-60 w-full max-w-sm place-items-center overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)]">
              <motion.span
                aria-hidden
                className="absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.42),transparent_70%)] blur-md"
                animate={running && !reduceMotion ? { x: [-72, 72, -72] } : undefined}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              />
              <span className="relative font-display text-3xl font-light tabular-nums tracking-tight text-foreground/95">{clock(remaining)}</span>
              <span className="absolute bottom-4 text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
                {running ? "Slow sway" : finished ? "Complete" : "Moving practice"}
              </span>
            </div>
          ) : null}

          {variant === "walk" ? (
            <div className="relative flex w-full max-w-sm flex-col items-center gap-3 overflow-hidden rounded-[32px] border border-border/30 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.16),transparent_70%)] px-4 py-7">
              <div className="flex items-center gap-3" aria-hidden>
                {[0, 1, 2, 3, 4].map((step) => (
                  <motion.span
                    key={step}
                    className="h-2.5 w-2.5 rounded-full bg-primary/70"
                    animate={running && !reduceMotion ? { opacity: [0.2, 1, 0.2], y: [0, -6, 0] } : undefined}
                    transition={{ duration: 1.6, repeat: Infinity, delay: step * 0.25, ease: "easeInOut" }}
                  />
                ))}
              </div>
              <span className="font-display text-3xl font-light tabular-nums tracking-tight text-foreground/95">{clock(remaining)}</span>
              <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/70">
                {running ? "Walking" : finished ? "Complete" : "Walking session"}
              </span>
            </div>
          ) : null}
        </div>

        {note ? (
          <p role="note" className="rounded-2xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-[11px] italic leading-relaxed text-primary/85">
            {note}
          </p>
        ) : null}

        <p className="sr-only" role="status" aria-live="polite">
          {running ? `${title ?? "Practice"} running. ${clock(remaining)} remaining.` : finished ? `${title ?? "Practice"} complete.` : `${title ?? "Practice"} ready.`}
        </p>

        <div
          className="h-1.5 overflow-hidden rounded-full bg-border/25"
          role="progressbar"
          aria-label="Timer progress"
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





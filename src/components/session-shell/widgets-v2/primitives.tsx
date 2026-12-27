import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { ChoiceChip, PrimarySeal, TextArea, TextField, TimerRing } from "@/components/session-shell/kit/atoms";

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">{children}</p>;
}

export function ScaleRow({
  value,
  onChange,
  min = 0,
  max = 10,
  low,
  high,
}: {
  value: number | null;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  low?: string;
  high?: string;
}) {
  const values = useMemo(() => Array.from({ length: max - min + 1 }, (_, i) => i + min), [min, max]);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Scale, ${min} to ${max}`}>
        {values.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            className={cn(
              "h-9 min-w-9 rounded-xl border text-xs tabular-nums transition",
              value === n
                ? "border-primary/50 bg-primary/15 text-primary"
                : "border-border/35 text-foreground/75 hover:border-primary/30",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      {(low || high) && (
        <div className="flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
          <span>{low}</span>
          <span>{high}</span>
        </div>
      )}
    </div>
  );
}

const EMOTIONS = ["calm", "grateful", "tender", "restless", "heavy", "angry", "afraid", "numb"];

export function EmotionGrid({ value, onChange }: { value: string | null; onChange: (value: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {EMOTIONS.map((emotion) => (
        <button
          key={emotion}
          type="button"
          onClick={() => onChange(emotion)}
          aria-pressed={value === emotion}
          className={cn(
            "rounded-2xl border px-3 py-3 text-sm capitalize transition",
            value === emotion
              ? "border-primary/50 bg-primary/15 text-primary"
              : "border-border/35 text-foreground/80 hover:border-primary/30",
          )}
        >
          {emotion}
        </button>
      ))}
    </div>
  );
}

export function EmotionWheelRadial({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative mx-auto h-64 w-64" role="group" aria-label="Emotion wheel">
      <div
        aria-hidden
        className="absolute inset-7 rounded-full border border-primary/15 bg-[radial-gradient(circle_at_35%_30%,hsl(var(--primary)/0.18),transparent_65%)]"
      />
      {EMOTIONS.map((emotion, index) => {
        const angle = (index / EMOTIONS.length) * Math.PI * 2 - Math.PI / 2;
        const left = 50 + Math.cos(angle) * 41;
        const top = 50 + Math.sin(angle) * 41 + 2;
        const selected = value === emotion;
        return (
          <button
            key={emotion}
            type="button"
            onClick={() => onChange(emotion)}
            aria-pressed={selected}
            style={{ left: `${left}%`, top: `${top}%`, transform: "translate(-50%, -50%)" }}
            className={cn(
              "absolute rounded-full border px-2.5 py-1.5 text-[11px] capitalize transition",
              selected
                ? "border-primary/60 bg-primary/20 text-primary shadow-[0_0_20px_hsl(var(--primary)/0.25)]"
                : "border-border/40 bg-card/80 text-foreground/80 hover:border-primary/30",
            )}
          >
            {emotion}
          </button>
        );
      })}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="grid h-24 w-24 place-items-center rounded-full border border-border/35 bg-background/70 text-center">
          <span className="px-2 text-xs capitalize text-foreground/80">{value ?? "name it"}</span>
        </div>
      </div>
    </div>
  );
}

const BODY_REGION_POINTS: Record<string, { x: number; y: number }> = {
  crown: { x: 50, y: 6 },
  head: { x: 50, y: 11 },
  eyes: { x: 50, y: 12.5 },
  face: { x: 50, y: 15.5 },
  jaw: { x: 50, y: 20.5 },
  neck: { x: 50, y: 25.5 },
  throat: { x: 50, y: 26.5 },
  shoulders: { x: 50, y: 31 },
  chest: { x: 50, y: 42 },
  heart: { x: 50, y: 43 },
  back: { x: 50, y: 47 },
  belly: { x: 50, y: 54 },
  stomach: { x: 50, y: 54 },
  pelvis: { x: 50, y: 61 },
  arms: { x: 24, y: 45 },
  hands: { x: 22, y: 66 },
  legs: { x: 50, y: 86 },
  knees: { x: 50, y: 80 },
  feet: { x: 50, y: 113 },
};

const BODY_VIEW_HEIGHT = 120;

export function BodyMapSVG({
  regions,
  value,
  onChange,
  compact = false,
}: {
  regions: string[];
  value: string | null;
  onChange: (region: string) => void;
  compact?: boolean;
}) {
  const placed = regions.filter((region) => BODY_REGION_POINTS[region]);
  const extra = regions.filter((region) => !BODY_REGION_POINTS[region]);
  return (
    <div className="space-y-2">
      <div
        className={cn(
          "relative mx-auto w-full max-w-[220px] rounded-3xl border border-border/30 bg-card/30",
          compact ? "h-56" : "h-72",
        )}
      >
        <svg viewBox={`0 0 100 ${BODY_VIEW_HEIGHT}`} className="h-full w-full" aria-hidden>
          <g fill="hsl(var(--foreground)/0.08)" stroke="hsl(var(--foreground)/0.22)" strokeWidth="1.1" strokeLinejoin="round">
            <circle cx="50" cy="14" r="8" />
            <path d="M38 27 Q50 23 62 27 L66 55 Q50 60 34 55 Z" />
            <path d="M38 29 C30 33 26 47 24 63 C23 68 29 70 31 65 C33 53 36 42 42 34 Z" />
            <path d="M62 29 C70 33 74 47 76 63 C77 68 71 70 69 65 C67 53 64 42 58 34 Z" />
            <path d="M39 56 L48 56 L46 110 C46 114 40 114 40 110 Z" />
            <path d="M52 56 L61 56 L60 110 C60 114 54 114 54 110 Z" />
          </g>
        </svg>
        {placed.map((region) => {
          const point = BODY_REGION_POINTS[region];
          const selected = value === region;
          return (
            <button
              key={region}
              type="button"
              onClick={() => onChange(region)}
              aria-pressed={selected}
              style={{ left: `${point.x}%`, top: `${(point.y / BODY_VIEW_HEIGHT) * 100}%`, transform: "translate(-50%, -50%)" }}
              className={cn(
                "absolute rounded-full border px-1.5 py-0.5 text-[9px] capitalize transition",
                selected
                  ? "border-primary/70 bg-primary/25 text-primary shadow-[0_0_16px_hsl(var(--primary)/0.3)]"
                  : "border-border/40 bg-background/80 text-foreground/75 hover:border-primary/40",
              )}
            >
              {region}
            </button>
          );
        })}
      </div>
      {extra.length ? (
        <div className="flex flex-wrap justify-center gap-1.5">
          {extra.map((region) => {
            const selected = value === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => onChange(region)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] capitalize transition",
                  selected
                    ? "border-primary/60 bg-primary/20 text-primary"
                    : "border-border/40 text-foreground/75 hover:border-primary/30",
                )}
              >
                {region}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function WaveformMeter({ active = true, bars = 18 }: { active?: boolean; bars?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="flex h-8 items-end gap-[3px]" aria-hidden>
      {Array.from({ length: bars }, (_, index) => {
        const height = 20 + ((index * 37) % 70);
        return (
          <span
            key={index}
            className={cn(
              "w-1 rounded-full bg-primary/60 transition-[height,opacity] duration-300",
              active && !reduceMotion && "animate-pulse",
            )}
            style={{
              height: `${active ? height : 14}%`,
              animationDelay: `${(index % 6) * 90}ms`,
            }}
          />
        );
      })}
    </div>
  );
}

function useRovingArrowNavigation(
  count: number,
  options: { id: string }[],
  onChange: (id: string) => void,
  buttonsRef: { current: (HTMLButtonElement | null)[] },
) {
  const handler = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % count;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    const target = buttonsRef.current[next];
    if (target) target.focus();
    onChange(options[next].id);
  };
  return handler;
}

export function OptionGrid({
  options,
  value,
  onChange,
  columns = 2,
  ariaLabel,
}: {
  options: { id: string; label: string; detail?: string }[];
  value: string | null;
  onChange: (id: string) => void;
  columns?: 2 | 3;
  ariaLabel?: string;
}) {
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKeyDown = useRovingArrowNavigation(options.length, options, onChange, buttonsRef);
  return (
    <div className={cn("grid gap-2", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")} role="group" aria-label={ariaLabel ?? "Choose"}>
      {options.map((option, index) => (
        <button
          key={option.id}
          type="button"
          ref={(el) => {
            buttonsRef.current[index] = el;
          }}
          tabIndex={value === option.id || (value === null && index === 0) ? 0 : -1}
          onClick={() => onChange(option.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          aria-pressed={value === option.id}
          className={cn(
            "rounded-2xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            value === option.id
              ? "border-primary/50 bg-primary/10"
              : "border-border/35 hover:border-primary/30",
          )}
        >
          <span className="block text-sm text-foreground/90">{option.label}</span>
          {option.detail && <span className="mt-0.5 block text-[11px] text-muted-foreground">{option.detail}</span>}
        </button>
      ))}
    </div>
  );
}

export function ChipRow({
  options,
  value,
  onChange,
  ariaLabel,
  size = "sm",
}: {
  options: { id: string; label: string; detail?: string }[];
  value: string | null;
  onChange: (id: string) => void;
  ariaLabel?: string;
  size?: "sm" | "md";
}) {
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKeyDown = useRovingArrowNavigation(options.length, options, onChange, buttonsRef);
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel ?? "Choose"}>
      {options.map((option, index) => (
        <button
          key={option.id}
          type="button"
          ref={(el) => {
            buttonsRef.current[index] = el;
          }}
          tabIndex={value === option.id || (value === null && index === 0) ? 0 : -1}
          onClick={() => onChange(option.id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
          aria-pressed={value === option.id}
          className={cn(
            "rounded-full border text-[12px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
            size === "md" ? "px-4 py-2" : "px-3 py-1.5",
            value === option.id
              ? "border-primary/50 bg-primary/15 text-primary"
              : "border-border/35 text-foreground/75 hover:border-primary/30",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function CountingComplete({
  onComplete,
  label = "Complete",
  disabled = false,
}: {
  onComplete: () => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex justify-end">
      <PrimarySeal onClick={onComplete} disabled={disabled} label={label} />
    </div>
  );
}

export interface BreathPhase {
  key: "inhale" | "hold" | "exhale" | "rest";
  label: string;
  seconds: number;
}

const BREATH_PATTERN: readonly BreathPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 2 },
  { key: "exhale", label: "Exhale", seconds: 6 },
  { key: "rest", label: "Rest", seconds: 2 },
];

export const BREATH_PATTERNS: Record<string, { label: string; detail: string; phases: readonly BreathPhase[] }> = {
  calm: { label: "Calm", detail: "4 · 2 · 6 · 2", phases: BREATH_PATTERN },
  box: {
    label: "Box",
    detail: "4 · 4 · 4 · 4",
    phases: [
      { key: "inhale", label: "Inhale", seconds: 4 },
      { key: "hold", label: "Hold", seconds: 4 },
      { key: "exhale", label: "Exhale", seconds: 4 },
      { key: "rest", label: "Rest", seconds: 4 },
    ],
  },
  deep: {
    label: "Deep release",
    detail: "4 · 7 · 8",
    phases: [
      { key: "inhale", label: "Inhale", seconds: 4 },
      { key: "hold", label: "Hold", seconds: 7 },
      { key: "exhale", label: "Exhale", seconds: 8 },
    ],
  },
};

function breathPhaseAt(elapsed: number, phases: readonly BreathPhase[], cycle: number) {
  const position = cycle > 0 ? elapsed % cycle : 0;
  let acc = 0;
  for (let index = 0; index < phases.length; index += 1) {
    const phase = phases[index];
    if (position < acc + phase.seconds) return { phase, index, remaining: Math.ceil(acc + phase.seconds - position) };
    acc += phase.seconds;
  }
  return { phase: phases[0], index: 0, remaining: phases[0]?.seconds ?? 4 };
}

export function BreathPacer({
  seconds = 300,
  onComplete,
  compact = false,
  pattern,
}: {
  seconds?: number;
  onComplete: () => void;
  compact?: boolean;
  pattern?: readonly BreathPhase[];
}) {
  const reduceMotion = useReducedMotion();
  const phases = pattern && pattern.length > 0 ? pattern : BREATH_PATTERN;
  const cycle = useMemo(() => phases.reduce((sum, phase) => sum + phase.seconds, 0), [phases]);
  const total = Math.max(60, seconds);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const baseRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) return;
      const total_elapsed = baseRef.current + (Date.now() - startedAt) / 1000;
      const next = Math.min(total, Math.floor(total_elapsed));
      setElapsed(next);
      if (total_elapsed >= total) {
        baseRef.current = total;
        startedAtRef.current = null;
        setElapsed(total);
        setRunning(false);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, total]);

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
      finishedRef.current = false;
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
    if (finishedRef.current) return;
    finishedRef.current = true;
    onCompleteRef.current();
  };

  const { phase } = breathPhaseAt(elapsed, phases, cycle);
  const cycles = cycle > 0 ? Math.floor(elapsed / cycle) : 0;
  const scale = reduceMotion ? 1 : phase.key === "inhale" ? 1.14 : phase.key === "exhale" ? 0.86 : 1;
  const progress = Math.min(1, elapsed / total);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center py-2">
        <div
          aria-hidden
          className={cn(
            "relative flex items-center justify-center rounded-full border border-primary/20",
            !reduceMotion && "transition-transform duration-1000 ease-in-out",
          )}
          style={{
            width: compact ? 120 : 168,
            height: compact ? 120 : 168,
            transform: `scale(${running ? scale : 1})`,
            background:
              "radial-gradient(circle at 35% 30%, hsl(var(--primary)/0.28), hsl(var(--primary)/0.05) 58%, transparent 72%)",
          }}
        >
          <span className="text-xs uppercase tracking-[0.28em] text-foreground/70">{running ? phase.label : "Ready"}</span>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {running ? `Breath phase: ${phase.label}. ${cycles} cycles finished.` : "Breathing practice ready."}
      </p>
      <div className="flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
        <span>{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} / {Math.floor(total / 60)} min</span>
        <span>{cycles} cycles</span>
      </div>
      <div
        className="h-1 overflow-hidden rounded-full bg-border/30"
        role="progressbar"
        aria-label="Breathing progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div className="h-full rounded-full bg-primary/70 transition-all motion-reduce:transition-none" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={toggle} className="rounded-full">
          {running ? "Pause" : elapsed >= total ? "Begin again" : elapsed ? "Resume" : "Begin breathing"}
        </Button>
        <PrimarySeal onClick={finish} label={elapsed >= total ? "Complete" : "Finish early"} />
      </div>
    </div>
  );
}

export function MeditationClock({
  seconds = 600,
  onComplete,
  compact = false,
}: {
  seconds?: number;
  onComplete: () => void;
  compact?: boolean;
}) {
  const total = Math.max(30, seconds);
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const endAt = endAtRef.current;
      if (endAt === null) return;
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        endAtRef.current = null;
        setRunning(false);
        onCompleteRef.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (running) {
      const endAt = endAtRef.current ?? Date.now();
      setLeft(Math.max(0, Math.ceil((endAt - Date.now()) / 1000)));
      endAtRef.current = null;
      setRunning(false);
      return;
    }
    if (left <= 0) return;
    finishedRef.current = false;
    endAtRef.current = Date.now() + left * 1000;
    setRunning(true);
  };

  const reset = () => {
    endAtRef.current = null;
    finishedRef.current = false;
    setRunning(false);
    setLeft(total);
  };

  const finish = () => {
    endAtRef.current = null;
    setRunning(false);
    if (finishedRef.current) return;
    finishedRef.current = true;
    onCompleteRef.current();
  };

  return (
    <div className="space-y-4">
      <div
        className="flex justify-center py-1 text-primary/85"
        role="timer"
        aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`}
      >
        <TimerRing progress={1 - left / total} label={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`} size={compact ? 132 : 168} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={toggle} className="rounded-full">
          {running ? "Pause" : left === total ? "Start" : "Resume"}
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={reset} className="rounded-full text-muted-foreground">
            Reset
          </Button>
          <PrimarySeal onClick={finish} label="Finish" />
        </div>
      </div>
    </div>
  );
}

export function CounterPad({
  target = 108,
  label = "count",
  onComplete,
  onBump,
}: {
  target?: number;
  label?: string;
  onComplete: (count: number) => void;
  onBump?: () => void;
}) {
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const bump = useCallback(() => {
    onBump?.();
    setCount((value) => {
      const next = value + 1;
      if (next >= target) {
        setRounds((r) => r + 1);
        return 0;
      }
      return next;
    });
  }, [target, onBump]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-1 py-2">
        <button
          type="button"
          onClick={bump}
          className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-primary/25 bg-primary/5 text-center transition active:scale-95"
          aria-label={`Add one ${label}`}
        >
          <span className="font-display text-3xl tabular-nums text-foreground" aria-live="polite">{count}</span>
          <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{label}</span>
        </button>
        <p className="text-[11px] text-muted-foreground">
          {rounds} {rounds === 1 ? "round" : "rounds"} complete
        </p>
      </div>
      <div
        className="h-1 overflow-hidden rounded-full bg-border/30"
        role="progressbar"
        aria-label="Count progress"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={count}
      >
        <div className="h-full rounded-full bg-primary/70 transition-all motion-reduce:transition-none" style={{ width: `${(count / target) * 100}%` }} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setCount(0)} className="rounded-full text-muted-foreground">
          Reset
        </Button>
        <PrimarySeal onClick={() => onComplete(count + rounds * target)} label="Finish" />
      </div>
    </div>
  );
}

export function MultiLine({
  items,
  onChange,
  placeholders,
}: {
  items: string[];
  onChange: (items: string[]) => void;
  placeholders: string[];
}) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <TextField
          key={index}
          value={item}
          onChange={(value) => {
            const next = [...items];
            next[index] = value;
            onChange(next);
          }}
          placeholder={placeholders[index] ?? "One more"}
          label={placeholders[index] ?? `Item ${index + 1}`}
        />
      ))}
    </div>
  );
}

export function useRecordedVoice() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setRecording(false);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Recording is not available in this browser. Write the note instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => chunksRef.current.push(event.data);
      recorder.onstop = () => stream.getTracks().forEach((track) => track.stop());
      recorder.start();
      recorderRef.current = recorder;
      setSeconds(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch {
      setError("Microphone was not available. Write the note instead.");
    }
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { recording, seconds, error, start, stop };
}

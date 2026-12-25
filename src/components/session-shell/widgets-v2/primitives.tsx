import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

export function OptionGrid({
  options,
  value,
  onChange,
  columns = 2,
}: {
  options: { id: string; label: string; detail?: string }[];
  value: string | null;
  onChange: (id: string) => void;
  columns?: 2 | 3;
}) {
  return (
    <div className={cn("grid gap-2", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={cn(
            "rounded-2xl border px-3 py-3 text-left transition",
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

const BREATH_PATTERN = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 2 },
  { key: "exhale", label: "Exhale", seconds: 6 },
  { key: "rest", label: "Rest", seconds: 2 },
] as const;

export function BreathPacer({
  seconds = 300,
  onComplete,
  compact = false,
}: {
  seconds?: number;
  onComplete: () => void;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const pattern = BREATH_PATTERN;
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState<number>(0);
  const [phaseLeft, setPhaseLeft] = useState<number>(pattern[0].seconds);
  const [cycles, setCycles] = useState(0);
  const total = Math.max(60, seconds);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((value) => Math.min(total, value + 1));
      setPhaseLeft((left) => {
        if (left > 1) return left - 1;
        setPhaseIndex((index) => {
          const next = (index + 1) % pattern.length;
          setPhaseLeft(pattern[next].seconds);
          if (next === 0) setCycles((count) => count + 1);
          return next;
        });
        return pattern[(phaseIndex + 1) % pattern.length].seconds;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phaseIndex, total, pattern]);

  useEffect(() => {
    if (elapsed >= total) setRunning(false);
  }, [elapsed, total]);

  const phase = pattern[phaseIndex];
  const scale = reduceMotion ? 1 : phase.key === "inhale" ? 1.14 : phase.key === "exhale" ? 0.86 : 1;
  const progress = elapsed / total;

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
        {running ? `Breath phase: ${phase.label === "Rest" ? "Rest" : phase.label}. ${cycles} cycles finished.` : "Breathing practice ready."}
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
        <Button variant="ghost" onClick={() => setRunning((value) => !value)} className="rounded-full">
          {running ? "Pause" : elapsed ? "Resume" : "Begin breathing"}
        </Button>
        <PrimarySeal
          onClick={() => {
            setRunning(false);
            onComplete();
          }}
          label={elapsed >= total ? "Complete" : "Finish early"}
        />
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
  const reduceMotion = useReducedMotion();
  const total = Math.max(30, seconds);
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running || left <= 0) return;
    const id = window.setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, left]);

  useEffect(() => {
    if (left === 0 && !done) {
      setDone(true);
      setRunning(false);
      onComplete();
    }
  }, [left, done, onComplete]);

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
        <Button variant="ghost" onClick={() => setRunning((value) => !value)} className="rounded-full">
          {running ? "Pause" : left === total ? "Start" : "Resume"}
        </Button>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              setRunning(false);
              setLeft(total);
              setDone(false);
            }}
            className="rounded-full text-muted-foreground"
          >
            Reset
          </Button>
          <PrimarySeal
            onClick={() => {
              setRunning(false);
              onComplete();
            }}
            label="Finish"
          />
        </div>
      </div>
    </div>
  );
}

export function CounterPad({
  target = 108,
  label = "count",
  onComplete,
}: {
  target?: number;
  label?: string;
  onComplete: (count: number) => void;
}) {
  const [count, setCount] = useState(0);
  const [rounds, setRounds] = useState(0);
  const bump = useCallback(() => {
    setCount((value) => {
      const next = value + 1;
      if (next >= target) {
        setRounds((r) => r + 1);
        return 0;
      }
      return next;
    });
  }, [target]);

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

/**
 * Kit atoms — the 14 shared units every molecule is built from.
 *
 * Props only. No fetching, no timers, no business logic. If an atom needs to
 * know about a session, it is not an atom.
 */
import { useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/design-system";
import { TYPE, RADIUS, intensityDots } from "./tokens";
import { clamp } from "./config";

export function CueText({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={cn(TYPE.cue, className)}>{children}</p>;
}

export function DisplayTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={cn(TYPE.display, className)}>{children}</h2>;
}

export function BodyCopy({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={cn(TYPE.body, className)}>{children}</p>;
}

export function QuoteBlock({ text, attribution }: { text: string; attribution?: string }) {
  return (
    <blockquote className="space-y-1.5 border-l-2 border-primary/30 pl-3">
      <p className={TYPE.cue}>{text}</p>
      {attribution && <footer className={TYPE.caption}>{attribution}</footer>}
    </blockquote>
  );
}

export function SafetyNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="note"
      className={cn(
        "rounded-2xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] italic leading-relaxed text-primary/90",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function ProgressRail({ progress, className = "" }: { progress: number; className?: string }) {
  const pct = clamp(progress, 0, 1) * 100;
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-full bg-border/30", className)} aria-hidden>
      <div className="h-full rounded-full bg-primary/70 transition-all duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function TimerRing({
  progress,
  label,
  size = 132,
}: {
  progress: number;
  label?: string;
  size?: number;
}) {
  const pct = clamp(progress, 0, 1);
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="text-primary/80 transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none"
        />
      </svg>
      {label && <span className="absolute font-display text-2xl font-light tabular-nums">{label}</span>}
    </div>
  );
}

export function TallyBadge({ count, label = "noticed" }: { count: number; label?: string }) {
  return (
    <span className={cn(RADIUS.full, "inline-flex items-center gap-1.5 border border-border/40 px-3 py-1", TYPE.meta)} aria-live="polite">
      <span className="tabular-nums text-foreground/85">{count}</span>
      <span>{label}</span>
    </span>
  );
}

export function ChoiceChip({
  active,
  onClick,
  children,
  disabled = false,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition",
        active
          ? "border-primary/50 bg-primary/15 text-primary"
          : "border-border/35 text-foreground/80 hover:text-foreground",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      {children}
    </button>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  label,
  minHeight = 112,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  minHeight?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder ?? "Write what is true, without editing."}
      aria-label={label}
      style={{ minHeight }}
      className="w-full resize-none rounded-2xl border border-border/40 bg-background/40 px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
    />
  );
}

export function TextField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className="w-full rounded-2xl border border-border/40 bg-background/40 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
    />
  );
}

export function PrimarySeal({ onClick, disabled = false, label = "Seal it" }: { onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <Button data-seal="true" onClick={onClick} disabled={disabled} className={cn(RADIUS.full, "px-6")}>
      {label}
    </Button>
  );
}

export function GhostAction({ onClick, disabled = false, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <Button variant="ghost" onClick={onClick} disabled={disabled} className={cn(RADIUS.full, "text-muted-foreground")}>
      {children}
    </Button>
  );
}

export function StageFrame({
  eyebrow,
  title,
  cue,
  why,
  intensity,
  progress,
  safety,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  cue?: string;
  why?: string;
  intensity?: number;
  progress?: number;
  safety?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className={TYPE.caption}>{eyebrow}</span>
        {typeof intensity === "number" && (
          <span className="flex gap-0.5" aria-label={`Intensity ${intensityDots(intensity)} of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className={cn("h-1 w-1 rounded-full", i < intensityDots(intensity) ? "bg-primary/70" : "bg-border/60")}
              />
            ))}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <DisplayTitle>{title}</DisplayTitle>
        {why && <BodyCopy className="text-muted-foreground">{why}</BodyCopy>}
        {cue && <CueText>{cue}</CueText>}
      </div>

      {typeof progress === "number" && <ProgressRail progress={progress} />}

      {children}

      {safety && <SafetyNote>{safety}</SafetyNote>}

      {footer && <div className="flex flex-wrap items-center justify-between gap-2 pt-1">{footer}</div>}
    </div>
  );
}

/* ── Progressive reveal + silence beat ─────────────────────────────────── */

/** Reveal text line by line. Reduced motion shows it at once. */
export function Reveal({
  text,
  className = "",
  staggerMs = 60,
  as = "p",
}: {
  text: string;
  className?: string;
  staggerMs?: number;
  as?: "p" | "h2" | "blockquote";
}) {
  const reduce = useReducedMotion();
  const lines = text.split(/(?<=[.!?])\s+/).filter((line) => line.trim().length > 0);
  const [shown, setShown] = useState(reduce ? lines.length : 1);

  useEffect(() => {
    if (reduce) return;
    if (shown >= lines.length) return;
    const timer = window.setTimeout(() => setShown((value) => Math.min(lines.length, value + 1)), staggerMs);
    return () => window.clearTimeout(timer);
  }, [shown, lines.length, staggerMs, reduce]);

  const Tag = as;
  return (
    <Tag className={cn(className)} aria-live="polite">
      {lines.slice(0, shown).map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      ))}
    </Tag>
  );
}

/** A held silence with an honest way out. */
export function SilenceBeat({
  seconds = 3,
  label = "Silence",
  onDone,
  className = "",
}: {
  seconds?: number;
  label?: string;
  onDone?: () => void;
  className?: string;
}) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      onDone?.();
      return;
    }
    const timer = window.setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, onDone]);

  return (
    <div className={cn("flex flex-col items-center gap-2 py-4", className)} aria-live="polite">
      <p className={TYPE.caption}>{label}</p>
      <p className="font-display text-2xl tabular-nums text-foreground/80">{Math.max(0, remaining)}</p>
      <button type="button" onClick={() => { setRemaining(0); onDone?.(); }} className="text-[11px] text-muted-foreground/70 hover:text-foreground">
        skip the silence
      </button>
    </div>
  );
}

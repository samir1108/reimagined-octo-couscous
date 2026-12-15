/**
 * HoldRing — press-and-hold a ring until it completes.
 *
 * The shared attention anchor for rich widgets (The Gap, Reaction Replay):
 * holding IS the practice — the ring fills only while the finger stays down,
 * and letting go early resets it. Progress is SVG stroke, updated via rAF;
 * completion fires exactly once.
 */
import { useEffect, useRef, useState } from "react";

interface Props {
  /** Hold duration in seconds. */
  seconds: number;
  onHeld: () => void;
  label?: string;
  size?: number;
}

export function HoldRing({ seconds, onHeld, label, size = 180 }: Props) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const tick = (ts: number) => {
    if (startRef.current === null) startRef.current = ts;
    const p = Math.min(1, (ts - startRef.current) / (seconds * 1000));
    setProgress(p);
    if (p >= 1) {
      if (!doneRef.current) {
        doneRef.current = true;
        onHeld();
      }
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const begin = (e: React.PointerEvent) => {
    if (doneRef.current) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setHolding(true);
    startRef.current = null;
    rafRef.current = requestAnimationFrame(tick);
  };

  const release = () => {
    if (doneRef.current) return;
    setHolding(false);
    startRef.current = null;
    setProgress(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };

  const R = 44;
  const C = 2 * Math.PI * R;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        aria-label={label ?? "Press and hold"}
        onPointerDown={begin}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        className="relative touch-none select-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 cursor-pointer"
        style={{ width: size, height: size }}
      >
        {/* track */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={R} fill="none" stroke="hsl(var(--border))" strokeOpacity={0.35} strokeWidth="3" />
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
          />
        </svg>
        {/* core */}
        <span
          className="absolute rounded-full bg-gradient-to-br from-primary/50 via-primary/25 to-accent/20 border border-primary/30 transition-transform duration-300"
          style={{
            inset: holding ? "22%" : "26%",
            transform: `scale(${1 + progress * 0.08})`,
          }}
          aria-hidden="true"
        />
        <span className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-display tabular-nums text-2xl text-foreground">{Math.floor(progress * 100)}%</span>
          <span className="text-[9px] font-display tracking-[0.25em] uppercase text-primary/80 mt-0.5">
            {doneRef.current ? "released" : holding ? "hold…" : "press & hold"}
          </span>
        </span>
      </button>
      {label && <p className="text-xs text-muted-foreground font-body text-center max-w-xs">{label}</p>}
    </div>
  );
}

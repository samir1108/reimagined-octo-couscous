import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import type { GuideMasterLens, GuidePracticeBridge } from "@/lib/guide";
import { ImmersivePractice } from "@/components/guide/widgets/ImmersivePractice";

interface Props {
  open: boolean;
  practice: GuidePracticeBridge | null;
  master?: GuideMasterLens | null;
  onClose: () => void;
}

function parseSeconds(duration: string): number {
  const match = duration.match(/(\d+)\s*(min|minute|sec|second)/i);
  if (!match) return 300;
  const value = Number(match[1]);
  if (!Number.isFinite(value) || value <= 0) return 300;
  return /sec/i.test(match[2]) ? value : value * 60;
}

/**
 * PRACTICE RITUAL â€” makes the lineage practice actionable inside Guide.
 * A quiet countdown, the master's portrait, and the practice's own steps.
 * No new backend; it is a doorway from the summary into the body.
 */
export default function PracticeRitual({ open, practice, master = null, onClose }: Props) {
  const total = useMemo(() => parseSeconds(practice?.duration ?? "5 min"), [practice?.duration]);
  const [remaining, setRemaining] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (open) {
      setRemaining(total);
      setRunning(false);
      setDone(false);
      startedRef.current = false;
    }
  }, [open, total]);

  useEffect(() => {
    if (!open || !running) return;
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [open, running]);

  useEffect(() => {
    if (remaining === 0 && open && running) {
      setRunning(false);
      setDone(true);
    }
  }, [remaining, open, running]);

  if (!practice) return null;

  const mmss = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  const progress = total > 0 ? 1 - remaining / total : 0;
  const circumference = 2 * Math.PI * 74;

  const begin = () => {
    startedRef.current = true;
    setRunning(true);
  };

  return (
    <ImmersivePractice
      open={open}
      title={practice.name}
      prompt={practice.description}
      onClose={onClose}
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="80" cy="80" r="74" fill="none" stroke="hsl(var(--border) / 0.35)" strokeWidth="1.5" />
          <circle
            cx="80"
            cy="80"
            r="74"
            fill="none"
            stroke="hsl(var(--primary) / 0.7)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>

        {master?.image ? (
          <img
            src={master.image}
            alt=""
            aria-hidden
            className="h-36 w-36 rounded-full border border-primary/25 object-cover object-[center_22%] opacity-90"
          />
        ) : (
          <div className="flex h-36 w-36 items-center justify-center rounded-full border border-primary/20 bg-primary/5">
            <span className="font-sacred text-sm italic text-primary/70">{master?.name ?? "Practice"}</span>
          </div>
        )}

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/35 opacity-0 transition-opacity hover:opacity-100">
          <p className="font-display text-3xl tabular-nums text-foreground">{mmss}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        {done ? (
          <div className="flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-5 py-2.5 text-sm text-primary">
            <Check className="h-4 w-4" />
            Practice complete
          </div>
        ) : running ? (
          <button
            type="button"
            onClick={() => setRunning(false)}
            className="flex items-center gap-2 rounded-full border border-border/40 px-5 py-2.5 text-sm text-foreground/85 transition-colors hover:border-primary/40"
          >
            <Pause className="h-4 w-4" />
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={begin}
            className="flex items-center gap-2 rounded-full bg-[linear-gradient(160deg,hsl(var(--primary)/0.9),hsl(var(--primary)/0.65))] px-5 py-2.5 text-sm font-medium text-[hsl(var(--primary-foreground))] shadow-[0_0_20px_hsl(var(--primary)/0.22)] transition-transform hover:scale-[1.02]"
          >
            <Play className="h-4 w-4" />
            {startedRef.current ? "Resume" : "Begin practice"}
          </button>
        )}
        <span className="font-display text-sm tabular-nums text-muted-foreground">{mmss}</span>
      </div>

      {practice.steps.length > 0 && (
        <ol className="mt-8 w-full max-w-md space-y-3 text-left">
          {practice.steps.map((step, i) => (
            <li key={i} className="flex gap-3 font-body text-[0.85rem] leading-relaxed text-muted-foreground">
              <span className="font-display text-primary/70">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}

      {master && (
        <p className="mt-7 text-[0.68rem] uppercase tracking-[0.24em] text-muted-foreground/60">
          From the stream of {master.name}
        </p>
      )}
    </ImmersivePractice>
  );
}

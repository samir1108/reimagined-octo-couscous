import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface FocusTimelineProps {
  elapsedSeconds: number;
  totalSeconds: number;
  distractions: number;
  reduceMotion?: boolean;
  onDistraction: () => void;
}

const FOCUS_CUES = [
  "Settle in and let the shoulders drop.",
  "Rest attention on the light.",
  "If the mind wanders, notice it softly.",
  "Return to the light without judgment.",
  "Stay with the glow a little longer.",
  "Notice what is here before you finish.",
];

export function FocusTimeline({
  elapsedSeconds,
  totalSeconds,
  distractions,
  reduceMotion = false,
  onDistraction,
}: FocusTimelineProps) {
  const progress = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const cueIndex = Math.min(FOCUS_CUES.length - 1, Math.floor(progress * FOCUS_CUES.length));

  return (
    <div className="flex flex-col items-center rounded-2xl border border-border/40 bg-background/40 px-4 py-8 text-center">
      <p className="text-[10px] uppercase tracking-[0.3em] text-primary/70">Focus</p>
      <motion.div
        animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
        transition={
          reduceMotion ? { duration: 0 } : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="my-6 h-24 w-24 rounded-full bg-primary/30 shadow-[0_0_45px_hsl(var(--primary)/0.45)] ring-1 ring-primary/40"
      />
      <p className="min-h-5 text-sm text-muted-foreground">{FOCUS_CUES[cueIndex]}</p>
      <div className="mt-4 flex items-center gap-1.5" aria-hidden>
        {FOCUS_CUES.map((cue, index) => (
          <span
            key={cue}
            title={cue}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              index <= cueIndex ? "bg-primary" : "bg-border/50",
            )}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={onDistraction}
        className="mt-5 rounded-full border border-primary/30 px-4 py-2 text-xs text-primary transition-colors hover:bg-primary/10"
      >
        I got distracted · {distractions}
      </button>
    </div>
  );
}

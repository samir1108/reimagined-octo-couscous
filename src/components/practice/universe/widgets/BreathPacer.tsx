import { motion } from "framer-motion";

interface BreathPacerProps {
  elapsedSeconds: number;
  totalSeconds: number;
  paused: boolean;
  reduceMotion?: boolean;
}

const CYCLE_SECONDS = 12;

export function BreathPacer({
  elapsedSeconds,
  totalSeconds,
  paused,
  reduceMotion = false,
}: BreathPacerProps) {
  const cycleTime = elapsedSeconds % CYCLE_SECONDS;
  const phase = cycleTime < 4 ? "Inhale" : cycleTime < 6 ? "Hold" : "Exhale";
  const cycles = Math.floor(elapsedSeconds / CYCLE_SECONDS);
  const scale = phase === "Exhale" ? 1 : 1.32;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-border/40 bg-background/40 px-4 py-8 text-center">
      <p className="text-[10px] uppercase tracking-[0.3em] text-primary/70">Breath pacer</p>
      <motion.div
        animate={reduceMotion ? { scale: 1 } : { scale }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                duration: phase === "Inhale" ? 4 : phase === "Hold" ? 0.3 : 6,
                ease: "easeInOut",
              }
        }
        className="my-6 flex h-24 w-24 items-center justify-center rounded-full border border-primary/40 bg-primary/15 shadow-[0_0_40px_hsl(var(--primary)/0.2)]"
      >
        <span className="text-[10px] uppercase tracking-wider text-primary/80">
          {paused ? "Paused" : phase}
        </span>
      </motion.div>
      <p className="text-sm text-muted-foreground">
        Let the circle guide the breath — inhale 4, hold 2, exhale 6. No need to strain.
      </p>
      <p className="mt-2 text-[10px] text-muted-foreground/70">
        {cycles} cycle{cycles === 1 ? "" : "s"} · {Math.max(0, totalSeconds - elapsedSeconds)}s left
      </p>
    </div>
  );
}

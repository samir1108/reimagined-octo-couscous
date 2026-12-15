/**
 * GapWidget — the pause between impulse and action (upgrades gap_noticing).
 *
 * Three movements: hold the ring while the pull is strongest (6s), name the
 * impulse in a few words, then say what happened in the gap. The hold is
 * the practice; the words just mark it.
 */
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { HoldRing } from "./HoldRing";

interface Props {
  prompt?: string;
  onComplete: (payload: Record<string, unknown>) => void;
}

type Phase = "hold" | "impulse" | "fate";

const FATES = [
  { value: "acted", label: "I acted anyway" },
  { value: "paused", label: "I paused longer" },
  { value: "noticed", label: "I only noticed" },
] as const;

export function GapWidget({ prompt, onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>("hold");
  const [impulse, setImpulse] = useState("");
  const startedRef = useRef(Date.now());

  const finish = (fate: string) => {
    onComplete({
      heldSec: 6,
      impulse: impulse.trim() || "(silent)",
      fate,
      durationSec: Math.round((Date.now() - startedRef.current) / 1000),
    });
  };

  return (
    <div className="w-full space-y-5">
      {prompt && (
        <p className="text-sm text-muted-foreground font-body leading-relaxed text-center px-2">{prompt}</p>
      )}

      {phase === "hold" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4">
          <p className="text-sm font-body text-foreground/90 text-center max-w-xs">
            Something is pulling at you right now. Hold the ring — don&apos;t obey it yet.
          </p>
          <HoldRing seconds={6} onHeld={() => setPhase("impulse")} label="Hold through the pull — let it peak and pass." />
        </motion.div>
      )}

      {phase === "impulse" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">In a few words — what were you about to do?</p>
          <input
            type="text"
            value={impulse}
            onChange={(e) => setImpulse(e.target.value)}
            placeholder="open the app… say the thing…"
            maxLength={140}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") setPhase("fate");
            }}
            className="w-full rounded-xl border border-border/30 bg-muted/20 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
          />
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setPhase("fate")}
              className="rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Continue →
            </button>
            <button
              type="button"
              onClick={() => { setImpulse(""); setPhase("fate"); }}
              className="rounded-full px-3 py-2 text-xs font-display text-muted-foreground hover:text-foreground transition-colors"
            >
              skip
            </button>
          </div>
        </motion.div>
      )}

      {phase === "fate" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <p className="text-sm font-body text-foreground/90 text-center">What happened in the gap?</p>
          <div className="grid grid-cols-3 gap-2">
            {FATES.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => finish(f.value)}
                className="rounded-xl border border-border/30 bg-card/50 px-2 py-3 text-xs font-display text-foreground/85 transition-all hover:border-primary/40 hover:-translate-y-0.5"
              >
                {f.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

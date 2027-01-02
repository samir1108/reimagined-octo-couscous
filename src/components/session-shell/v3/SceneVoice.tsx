/**
 * SceneVoice — the threshold speaks one line at a time.
 *
 * Instead of a wall of instructions to "read before the widget runs", the
 * step's script is paced like subtitles: one beat on screen, timed across the
 * threshold's duration, tap to skip a beat. The instrument below is already
 * live while the voice speaks, so narration and practice are one scene.
 */

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface SceneVoiceProps {
  beats: string[];
  /** Per-beat dwell time in ms. Defaults to 4s. */
  beatMs?: number;
  paused?: boolean;
  accent?: string;
  className?: string;
}

const MIN_BEAT_MS = 3800;

export function SceneVoice({ beats, beatMs = 4200, paused = false, accent = "#c9a227", className = "" }: SceneVoiceProps) {
  const reduce = useReducedMotion();
  const lines = beats.map((b) => b.trim()).filter(Boolean);
  const [index, setIndex] = useState(0);

  const signature = lines.join("|");
  const total = lines.length;

  useEffect(() => {
    setIndex(0);
  }, [signature]);

  useEffect(() => {
    if (paused || reduce || index >= total - 1) return;
    const dwell = Math.max(MIN_BEAT_MS, beatMs);
    const t = window.setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), dwell);
    return () => window.clearTimeout(t);
  }, [index, paused, reduce, beatMs, total]);

  if (!lines.length) return null;
  const line = lines[Math.min(index, lines.length - 1)];

  return (
    <div className={`relative ${className}`}>
      <div
        className="relative flex min-h-[3.25rem] items-start justify-center px-2 text-center"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={`${index}-${line}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(6px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: reduce ? 0.15 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-pretty text-[15px] leading-relaxed text-foreground/90 sm:text-base"
          >
            {line}
          </motion.p>
        </AnimatePresence>
      </div>

      {lines.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {lines.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Beat ${i + 1} of ${lines.length}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className="h-4 w-4 rounded-full p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              <span
                className="block h-1 w-full rounded-full transition-all duration-500"
                style={{
                  background: i === index ? accent : "rgba(255,255,255,0.22)",
                  boxShadow: i === index ? `0 0 10px ${accent}` : undefined,
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

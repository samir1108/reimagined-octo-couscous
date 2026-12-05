"use client";
/**
 * SessionPresence — the quiet layer around every sitting.
 *
 * Pause, resume, offline, safety and continuity are not screens you hunt for;
 * they appear where the reader already is, with one clear action each.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { getLastCarry } from "@/lib/session-shell/widgets/copy";
import { loadLifecycle } from "@/lib/session-shell/widgets/lifecycle";

export function useOnline(): boolean {
  const [online, setOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}

export function SessionPresence({
  paused,
  stepId,
  onResume,
  onLeave,
  onBreath,
  resumeHint,
}: {
  paused: boolean;
  stepId?: string | null;
  onResume: () => void;
  onLeave: () => void;
  onBreath: () => void;
  resumeHint?: string;
}) {
  const online = useOnline();
  const [resuming, setResuming] = useState(false);
  const carry = getLastCarry();

  useEffect(() => {
    if (!stepId) {
      setResuming(false);
      return;
    }
    const saved = loadLifecycle(stepId);
    setResuming(Boolean(saved && (saved.state === "paused" || saved.state === "resumed")));
  }, [stepId]);

  return (
    <>
      {/* Offline: the seal is still safe */}
      {!online && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-primary/30 bg-card/90 px-4 py-1.5 text-[11px] text-primary/90 shadow-lg backdrop-blur"
        >
          Offline · saved on this device, will land later
        </div>
      )}

      {/* Resume: where you left off, not a fresh start */}
      {!paused && resuming && (
        <div className="fixed inset-x-0 top-3 z-[65] mx-auto flex w-full max-w-md items-center justify-between gap-2 rounded-2xl border border-border/40 bg-card/90 px-3 py-2 text-[11px] text-muted-foreground shadow-lg backdrop-blur">
          <span className="truncate">{resumeHint || "You left this practice open. Continue where you stopped."}</span>
          <button type="button" onClick={() => setResuming(false)} className="rounded-full border border-border/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em]">
            Dismiss
          </button>
        </div>
      )}

      {/* Pause sheet: resume, leave, or one breath */}
      {paused && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[75] flex items-end justify-center bg-background/70 px-4 pb-6 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Sitting held"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full max-w-md space-y-3 rounded-3xl border border-border/40 bg-card/95 p-5 shadow-2xl backdrop-blur-xl"
          >
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">Held</p>
            <h2 className="font-display text-xl tracking-tight text-foreground">Nothing is being measured.</h2>
            <p className="text-sm leading-relaxed text-muted-foreground/85">
              The sitting holds exactly where you left it. Resume, take one breath, or leave it open.
            </p>
            {carry && (
              <p className="rounded-2xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] italic leading-relaxed text-primary/90">
                Last time: {carry}
              </p>
            )}
            <div className="flex flex-col gap-2 pt-1">
              <Button onClick={onResume} className="w-full rounded-full">
                Resume
              </Button>
              <Button variant="ghost" onClick={onBreath} className={cn("w-full rounded-full text-muted-foreground")}>
                One breath first
              </Button>
              <Button variant="ghost" onClick={onLeave} className="w-full rounded-full text-muted-foreground/80">
                Leave it open
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}

const FAMILY_SCENE: Record<string, string> = {
  stillness: "zen",
  breath: "aurora",
  body: "forest",
  heart: "embers",
  mind: "cosmos",
  devotion: "embers",
  sound: "ocean",
  movement: "forest",
  energy: "aurora",
  nature: "forest",
  focus: "zen",
  sleep: "cosmos",
  integration: "nebula",
  relational: "embers",
  challenge: "embers",
};

/** The room follows the act, not the plan alone. */
export function sceneForFamily(family: string | null | undefined, fallback = "forest"): string {
  if (!family) return fallback;
  return FAMILY_SCENE[family] ?? fallback;
}
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  OBS_DRIFT_OPTIONS,
  OBS_EMOTION_OPTIONS,
  OBS_SENSATION_OPTIONS,
  OBS_TASK_INSTRUCTIONS,
  OBS_TASK_SECONDS,
  OBS_THOUGHT_OPTIONS,
} from "@/lib/onboarding/observationTask";

export interface ObservationTaskValue {
  taps: number;
  drift: string;
  sensation: string;
  thought: string;
  emotion: string;
}

interface Props {
  value: ObservationTaskValue;
  onChange: (value: ObservationTaskValue) => void;
  onNext: () => void;
  onBack: () => void;
}

type Phase = "intro" | "running" | "followup";

export default function ObservationTaskScreen({ value, onChange, onNext, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [secondsLeft, setSecondsLeft] = useState(OBS_TASK_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase !== "running") return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          setPhase("followup");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [phase]);

  function start() {
    setSecondsLeft(OBS_TASK_SECONDS);
    onChange({ ...value, taps: 0 });
    setPhase("running");
  }

  function back() {
    if (phase === "intro") onBack();
    else if (phase === "running") {
      if (timerRef.current) clearInterval(timerRef.current);
      setPhase("intro");
    } else setPhase("intro");
  }

  const followupReady =
    value.drift !== "" && value.sensation !== "" && value.thought !== "" && value.emotion !== "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="min-h-[100dvh] bg-background px-5 py-8 text-foreground"
    >
      <div className="mx-auto w-full max-w-2xl">
        <div className="mb-5 flex items-center gap-3">
          <button
            onClick={back}
            aria-label="Back"
            className="grid h-9 w-9 place-items-center rounded-full border border-border/30 text-muted-foreground hover:border-border/60 hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[10px] uppercase tracking-[0.28em] text-primary/80">Observation · 30 seconds</span>
        </div>

        {phase === "intro" && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display text-2xl leading-snug sm:text-3xl">Notice, tap, notice again.</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{OBS_TASK_INSTRUCTIONS}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              No performance — there is no score to win. Then four quick questions follow.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={start}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-display text-sm tracking-wide text-primary-foreground transition hover:bg-primary/90"
              >
                Start 30 seconds
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {phase === "running" && (
          <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display text-2xl leading-snug sm:text-3xl">Tap when you notice.</h1>
            <p className="mt-2 text-sm text-muted-foreground">{OBS_TASK_INSTRUCTIONS}</p>
            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="font-display text-4xl tabular-nums text-primary">{secondsLeft}s</div>
              <div className="text-xs text-muted-foreground">Noticings: <span className="text-foreground/90 tabular-nums">{value.taps}</span></div>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...value, taps: value.taps + 1 })}
              className="mt-4 grid h-48 w-full place-items-center rounded-3xl border border-primary/40 bg-primary/10 text-lg font-display text-foreground transition active:scale-[0.98] hover:bg-primary/15"
            >
              I noticed something
            </button>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              A sound · a body sensation · a thought arriving
            </p>
          </motion.div>
        )}

        {phase === "followup" && (
          <motion.div key="followup" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-display text-2xl leading-snug sm:text-3xl">Four quick questions.</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              You tapped {value.taps} time{value.taps === 1 ? "" : "s"} in 30 seconds.
            </p>

            <div className="mt-5 space-y-3">
              <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
                <p className="text-xs text-foreground/90">How many times did attention wander?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {OBS_DRIFT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...value, drift: opt.id })}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${
                        value.drift === opt.id
                          ? "border-primary/60 bg-primary/20 text-foreground"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
                <p className="text-xs text-foreground/90">Did you catch a body sensation?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {OBS_SENSATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...value, sensation: opt.id })}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${
                        value.sensation === opt.id
                          ? "border-primary/60 bg-primary/20 text-foreground"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
                <p className="text-xs text-foreground/90">What was the last thought before the timer ended?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {OBS_THOUGHT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...value, thought: opt.id })}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${
                        value.thought === opt.id
                          ? "border-primary/60 bg-primary/20 text-foreground"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border/40 bg-card/40 p-3">
                <p className="text-xs text-foreground/90">Which emotion was present?</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {OBS_EMOTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ ...value, emotion: opt.id })}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${
                        value.emotion === opt.id
                          ? "border-primary/60 bg-primary/20 text-foreground"
                          : "border-border/40 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onNext}
                disabled={!followupReady}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-display text-sm tracking-wide text-primary-foreground transition hover:bg-primary/90 disabled:opacity-30"
              >
                Continue
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

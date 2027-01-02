import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuthReady } from "@/hooks/useAuthReady";
import { useCinematicSessionFlow, useFeatureFlagsReady } from "@/lib/session-shell/featureFlags";
import { useExperienceMachine } from "@/lib/session-shell/experience/useExperienceMachine";
import { ORB_STATE_BY_PHASE } from "@/lib/session-shell/experience/stateMachine";
import { useHoldGesture } from "@/lib/session-shell/experience/useHoldGesture";
import { buildComposeContext } from "@/lib/session-shell/experience/composer/context";
import { persistExperience, safeCompose } from "@/lib/session-shell/experience/resilience";
import { CINEMATIC_FRAMEWORKS } from "@/lib/session-shell/experience/frameworks";
import { registeredWidgetIds } from "@/lib/session-shell/experience/widgets/registry";
import {
  clearExperienceProgress,
  readExperienceProgress,
  saveExperienceProgress,
  takeExpiredProgress,
  withStepResult,
  type ExperienceProgress,
} from "@/lib/session-shell/experience/progress";
import { trackCinematicEvent } from "@/lib/session-shell/experience/analytics";
import { RevealScreen } from "./screens/RevealScreen";
import { ChapterScreen } from "./screens/ChapterScreen";
import { StepScreenV3 } from "./screens/StepScreenV3";
import { SummaryScreen } from "./screens/SummaryScreen";
import { EndEarlyDialog } from "./screens/EndEarlyDialog";
import { ResumePrompt } from "./screens/ResumePrompt";
import { SoundToggle } from "./screens/SoundToggle";
import { CinematicOrb, type OrbState } from "../CinematicOrb";
import { CinematicStage } from "../CinematicStage";
import { CinematicSessionProgress } from "../CinematicSessionProgress";
import type { SessionStep } from "@/lib/session-shell/types";
import type { ComposedSession, Mood, StepResult } from "@/lib/session-shell/experience/types";

const MINUTE_CHOICES = [2, 7, 12, 20] as const;
const MINUTES_KEY = "cinematic-minutes";
const MOODS: Array<{ id: Mood; label: string }> = [
  { id: "steady", label: "Steady" },
  { id: "restless", label: "Restless" },
  { id: "tired", label: "Tired" },
  { id: "heavy", label: "Heavy" },
  { id: "stuck", label: "Stuck" },
];

function readStoredMinutes(): number {
  try {
    const raw = window.localStorage.getItem(MINUTES_KEY);
    const value = Number(raw);
    if ((MINUTE_CHOICES as readonly number[]).includes(value)) return value;
  } catch {
    /* ignore */
  }
  return 7;
}

function storeMinutes(value: number): void {
  try {
    window.localStorage.setItem(MINUTES_KEY, String(value));
  } catch {
    /* ignore */
  }
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour <= 10) return "Good morning";
  if (hour >= 11 && hour <= 16) return "Good afternoon";
  if (hour >= 17 && hour <= 20) return "Good evening";
  return "Still awake";
}

function orbStateFor(phase: ReturnType<typeof useExperienceMachine>["state"]["phase"], session: ComposedSession | null, stepIndex: number): OrbState {
  if (phase === "step" || phase === "paused") {
    const kind = session?.steps[stepIndex]?.kind;
    if (kind === "breath") return "step-breath";
    if (kind === "inquiry" || kind === "release") return "step-writing";
    return "step-stillness";
  }
  return ORB_STATE_BY_PHASE[phase] as OrbState;
}

function CinematicSessionInner() {
  const navigate = useNavigate();
  const { user } = useAuthReady();
  const { state, send, reset } = useExperienceMachine();

  const [session, setSession] = useState<ComposedSession | null>(null);
  const [minutes, setMinutes] = useState<number>(() => readStoredMinutes());
  const [mood, setMood] = useState<Mood | null>(null);
  const [moodAfter, setMoodAfter] = useState<Mood | null>(null);
  const [results, setResults] = useState<StepResult[]>([]);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [saved, setSaved] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [exhausted, setExhausted] = useState(false);
  const [resumeSnapshot, setResumeSnapshot] = useState<ExperienceProgress | null>(null);
  const completionRef = useRef(false);

  const hold = useHoldGesture({
    durationMs: 3000,
    onComplete: () => send({ type: "HOLD_COMPLETE" }),
    onCancel: () => trackCinematicEvent("orb_hold_cancelled"),
  });

  useEffect(() => {
    if (hold.holding && state.phase === "idle") {
      send({ type: "HOLD_START" });
      trackCinematicEvent("orb_hold_started");
    }
    if (!hold.holding && state.phase === "holding") {
      send({ type: "HOLD_RELEASE" });
    }
  }, [hold.holding, state.phase, send]);

  // Load any resumable sitting; expire an old one as `left`.
  useEffect(() => {
    const read = readExperienceProgress();
    if (read.snapshot) {
      setResumeSnapshot(read.snapshot);
      return;
    }
    if (read.expired) {
      const expired = takeExpiredProgress();
      if (expired && user?.id) {
        void persistExperience({
          userId: user.id,
          session: {
            frameworkId: expired.session.frameworkId,
            title: expired.session.title,
            steps: expired.session.steps,
            reasons: expired.session.reasons,
            composerVersion: expired.session.composerVersion,
          },
          results: expired.results,
          status: "left",
          moodBefore: expired.moodBefore ?? null,
          minutesAvailable: expired.session.totalMinutes,
          completedAt: null,
        });
      }
    }
  }, [user?.id]);

  // Compose the next best session when entering `composing`.
  useEffect(() => {
    if (state.phase !== "composing") return;
    const context = buildComposeContext({
      mood,
      minutesAvailable: minutes,
      excludedFrameworkIds: excluded,
      availableWidgetIds: registeredWidgetIds(),
    });
    const composed = safeCompose(context);
    if (!composed) {
      send({ type: "FAILED", reason: "No practice fits this moment." });
      return;
    }
    setSession(composed);
    setResults([]);
    setActiveSeconds(0);
    setSaved(false);
    setMoodAfter(null);
    completionRef.current = false;
    trackCinematicEvent("session_composed", {
      frameworkId: composed.frameworkId,
      minutes: composed.totalMinutes,
      composerVersion: composed.composerVersion,
    });
    send({ type: "SESSION_READY", totalSteps: composed.steps.length });
  }, [state.phase, mood, minutes, excluded, send]);

  // Persist once when reaching completion.
  useEffect(() => {
    if (state.phase !== "completing" || !session || completionRef.current) return;
    completionRef.current = true;
    let cancelled = false;
    void (async () => {
      let ok = false;
      if (user?.id) {
        const result = await persistExperience({
          userId: user.id,
          session: {
            frameworkId: session.frameworkId,
            title: session.title,
            steps: session.steps,
            reasons: session.reasons,
            composerVersion: session.composerVersion,
          },
          results,
          status: "completed",
          moodBefore: mood,
          moodAfter,
          minutesAvailable: minutes,
          completedAt: new Date().toISOString(),
        });
        ok = result.ok;
      }
      if (cancelled) return;
      clearExperienceProgress();
      setSaved(ok);
      trackCinematicEvent("session_completed", {
        frameworkId: session.frameworkId,
        minutes: session.totalMinutes,
        composerVersion: session.composerVersion,
      });
      send({ type: ok ? "SAVED" : "SAVE_FAILED" });
    })();
    return () => {
      cancelled = true;
    };
  }, [state.phase, session, results, user?.id, mood, moodAfter, minutes, send]);

  const framework = useMemo(
    () => (session ? CINEMATIC_FRAMEWORKS.find((f) => f.id === session.frameworkId) : undefined),
    [session],
  );
  const orbState = orbStateFor(state.phase, session, state.stepIndex);

  const recordStep = useCallback(
    (outcome: "completed" | "skipped") => {
      if (!session) return;
      const index = state.stepIndex;
      const base: ExperienceProgress = {
        session,
        stepIndex: index,
        results,
        activeSeconds,
        moodBefore: mood,
        savedAt: Date.now(),
      };
      const next = withStepResult(base, { index, outcome, activeSeconds: 0 }, index + 1);
      setResults(next.results);
      setActiveSeconds(next.activeSeconds);
      saveExperienceProgress(next);
      trackCinematicEvent(outcome === "completed" ? "step_completed" : "step_skipped", {
        stepKind: session.steps[index]?.kind,
        minutes: session.totalMinutes,
      });
      send({ type: outcome === "completed" ? "COMPLETE" : "SKIP" });
    },
    [session, state.stepIndex, results, activeSeconds, mood, send],
  );

  const startWithoutHolding = useCallback(() => {
    send({ type: "HOLD_START" });
    send({ type: "HOLD_COMPLETE" });
  }, [send]);

  const onAnother = useCallback(() => {
    if (!session) return;
    trackCinematicEvent("session_another_requested", { frameworkId: session.frameworkId });
    const next = Array.from(new Set([...excluded, session.frameworkId]));
    const allSeen = CINEMATIC_FRAMEWORKS.every((item) => next.includes(item.id));
    setExcluded(allSeen ? [] : next);
    setExhausted(allSeen);
    send({ type: "ANOTHER" });
  }, [session, excluded, send]);

  const onEnter = useCallback(() => {
    if (!session) return;
    trackCinematicEvent("session_entered", { frameworkId: session.frameworkId, minutes: session.totalMinutes });
    saveExperienceProgress({
      session,
      stepIndex: 0,
      results: [],
      activeSeconds: 0,
      moodBefore: mood,
      savedAt: Date.now(),
    });
    send({ type: "ENTER" });
  }, [session, mood, send]);

  const resume = useCallback(() => {
    if (!resumeSnapshot) return;
    setSession(resumeSnapshot.session);
    setResults(resumeSnapshot.results);
    setActiveSeconds(resumeSnapshot.activeSeconds);
    setMood(resumeSnapshot.moodBefore ?? null);
    trackCinematicEvent("session_resumed", {
      frameworkId: resumeSnapshot.session.frameworkId,
      composerVersion: resumeSnapshot.session.composerVersion,
    });
    const total = resumeSnapshot.session.steps.length;
    setResumeSnapshot(null);
    send({
      type: "RESTORE",
      stepIndex: Math.max(0, Math.min(total - 1, resumeSnapshot.stepIndex)),
      totalSteps: total,
      phase: "step",
    });
  }, [resumeSnapshot, send]);

  const startFresh = useCallback(() => {
    clearExperienceProgress();
    setResumeSnapshot(null);
  }, []);

  const leaveWithoutSaving = useCallback(() => {
    trackCinematicEvent("session_left", {
      frameworkId: session?.frameworkId,
      minutes: session?.totalMinutes,
    });
    clearExperienceProgress();
    setEndOpen(false);
    reset();
    navigate("/app");
  }, [session, reset, navigate]);

  const returnHome = useCallback(() => {
    reset();
    navigate("/app");
  }, [reset, navigate]);

  const progressSteps = useMemo(
    () =>
      session
        ? (session.steps.map((step) => ({ kind: step.kind, title: step.title, est_minutes: step.minutes })) as unknown as SessionStep[])
        : [],
    [session],
  );

  return (
    <div className="dark fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-background/80 text-foreground backdrop-blur-sm">
      <CinematicStage />
      <CinematicOrb state={orbState} hue={framework?.hue ?? 38} holdProgress={hold.progress} />

      <header className="relative z-10 flex items-center justify-between px-4 py-3 sm:px-6">
        <span className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground/70">ConsciousOS</span>
        <div className="flex items-center gap-2">
          <SoundToggle />
          {state.phase === "step" || state.phase === "paused" ? (
            <button
              type="button"
              onClick={() => setEndOpen(true)}
              className="rounded-full border border-border/40 px-3 py-1.5 text-xs text-muted-foreground/85 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              End
            </button>
          ) : null}
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col">
        {state.phase === "idle" && resumeSnapshot ? (
          <ResumePrompt
            title={resumeSnapshot.session.title}
            onResume={resume}
            onStartFresh={startFresh}
          />
        ) : null}

        {(state.phase === "idle" || state.phase === "holding") && !resumeSnapshot ? (
          <section className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 pb-12 text-center">
            <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground/80">{greeting()}</p>
            <button
              type="button"
              {...hold.handlers}
              style={hold.targetStyle}
              aria-label="Hold the orb"
              className="relative mt-6 grid h-56 w-56 select-none place-items-center rounded-full border border-primary/30 bg-[radial-gradient(circle_at_38%_30%,hsl(var(--primary)/0.35),transparent_68%)] text-foreground shadow-[0_0_80px_-20px_hsl(var(--primary)/0.7)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span className="absolute inset-0 rounded-full border border-white/10" />
              <span className="relative grid gap-1">
                <span className="font-display text-xl tracking-tight text-foreground/95">
                  {hold.holding ? `${Math.round(hold.progress * 100)}%` : "Hold the orb"}
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground/75">
                  {hold.holding ? "Hold steady" : "three seconds"}
                </span>
              </span>
            </button>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Hold to receive the next sitting. Release early to stay here.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Mood">
              {MOODS.map((item) => {
                const active = mood === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMood(active ? null : item.id)}
                    className={
                      "rounded-full border px-3.5 py-1.5 text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 " +
                      (active
                        ? "border-primary/55 bg-primary/15 text-primary"
                        : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground")
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label="Minutes">
              {MINUTE_CHOICES.map((value) => {
                const active = minutes === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setMinutes(value);
                      storeMinutes(value);
                    }}
                    className={
                      "h-9 rounded-full border px-3.5 text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 " +
                      (active
                        ? "border-primary/55 bg-primary/15 text-primary"
                        : "border-border/35 bg-card/20 text-foreground/75 hover:border-primary/40 hover:text-foreground")
                    }
                  >
                    {value} min
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={startWithoutHolding}
              className="mt-5 rounded-full px-4 py-2 text-xs text-muted-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Start without holding
            </button>
          </section>
        ) : null}

        {state.phase === "composing" ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-muted-foreground">Listening for the next sitting…</p>
          </div>
        ) : null}

        {state.phase === "reveal" && session ? (
          <RevealScreen
            session={session}
            framework={framework}
            onEnter={onEnter}
            onAnother={onAnother}
            onBack={() => send({ type: "BACK" })}
            exhausted={exhausted}
          />
        ) : null}

        {session && state.phase === "chapter" ? (
          <CinematicSessionProgress
            steps={progressSteps}
            cursor={state.stepIndex}
            completedIndices={results.filter((r) => r.outcome === "completed").map((r) => r.index)}
            skippedIndices={results.filter((r) => r.outcome === "skipped").map((r) => r.index)}
            paused={state.phase === "paused"}
          />
        ) : null}

        {state.phase === "chapter" && session ? (
          <ChapterScreen
            index={state.stepIndex}
            total={state.totalSteps}
            title={session.steps[state.stepIndex]?.title ?? ""}
            onDone={() => send({ type: "CHAPTER_DONE" })}
          />
        ) : null}

        {state.phase === "step" && session ? (
          <StepScreenV3
            session={session}
            index={state.stepIndex}
            paused={false}
            onPause={() => send({ type: "PAUSE" })}
            onResume={() => send({ type: "RESUME" })}
            onComplete={() => recordStep("completed")}
            onSkip={() => recordStep("skipped")}
          />
        ) : null}

        {state.phase === "paused" && session ? (
          <StepScreenV3
            session={session}
            index={state.stepIndex}
            paused
            onPause={() => send({ type: "PAUSE" })}
            onResume={() => send({ type: "RESUME" })}
            onComplete={() => recordStep("completed")}
            onSkip={() => recordStep("skipped")}
          />
        ) : null}

        {state.phase === "completing" ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-muted-foreground">Closing the sitting…</p>
          </div>
        ) : null}

        {state.phase === "summary" && session ? (
          <SummaryScreen
            session={session}
            results={results}
            activeSeconds={activeSeconds}
            saved={saved}
            moodBefore={mood}
            moodAfter={moodAfter}
            onMoodAfter={setMoodAfter}
            onReturn={returnHome}
          />
        ) : null}

        {state.phase === "error" ? (
          <section className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
            <p className="text-sm leading-relaxed text-muted-foreground">{state.error ?? "Something interrupted the sitting."}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => send({ type: "RETRY" })}
                className="rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-sm text-primary"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => send({ type: "BACK" })}
                className="rounded-full px-4 py-2 text-sm text-muted-foreground"
              >
                Back
              </button>
            </div>
          </section>
        ) : null}
      </main>

      <EndEarlyDialog
        open={endOpen}
        onKeepGoing={() => setEndOpen(false)}
        onEndAndSave={() => {
          setEndOpen(false);
          trackCinematicEvent("end_early", { frameworkId: session?.frameworkId, minutes: session?.totalMinutes });
          send({ type: "END" });
        }}
        onLeaveWithoutSaving={leaveWithoutSaving}
      />
    </div>
  );
}

/**
 * Mounted by the cinematic route. Flag off → existing flow (redirect home).
 */
export function CinematicSessionExperience() {
  const ready = useFeatureFlagsReady();
  const enabled = useCinematicSessionFlow();
  if (!ready) {
    return (
      <div className="fixed inset-0 z-[60] grid place-items-center bg-background/80 text-sm text-muted-foreground">
        Opening the room…
      </div>
    );
  }
  if (!enabled) return <Navigate to="/app" replace />;
  return <CinematicSessionInner />;
}

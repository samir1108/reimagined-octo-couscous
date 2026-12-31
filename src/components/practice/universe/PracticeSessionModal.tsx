import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Clock, Pause, Play, Sparkles, X } from "lucide-react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { getLevelDef } from "@/lib/practice/universe/levels";
import type { SessionAdaptation } from "@/lib/practice/universe/adaptive";
import type { PracticeTaxonomyDomain } from "@/lib/practice/universe/taxonomy";
import type { PracticeSpec } from "@/lib/practice/universe/types";
import {
  clearDraft,
  writeDraft,
  type PracticeDraft,
} from "@/lib/practice/universe/draft";
import { trackPracticeEvent } from "@/lib/practice/universe/telemetry";
import {
  BODY_REGIONS,
  BodyScanSequence,
  BreathPacer,
  FocusTimeline,
  MOVEMENT_STEPS,
  MovementFlow,
  SENSE_ITEMS,
  SensesScan,
  WritingPrompt,
} from "./widgets";

export interface PracticeSessionResult {
  practiceId: string;
  selfReport: number;
  confidence: number;
  observations: number;
  note: string;
  integration: string;
  durationSec: number;
}

interface PracticeSessionModalProps {
  practice: PracticeSpec;
  domain: PracticeTaxonomyDomain;
  adaptation: SessionAdaptation;
  initialDraft?: PracticeDraft | null;
  onClose: () => void;
  onComplete: (result: PracticeSessionResult) => void;
}

const STAGES = ["Arrival", "Understand", "Experience", "Observe", "Integrate", "Complete"] as const;

const OBSERVE_OPTIONS = [
  { label: "Barely present", score: 2 },
  { label: "Some moments of it", score: 4 },
  { label: "Clearly noticed", score: 6 },
  { label: "Strong and steady", score: 8 },
  { label: "Deep and effortless", score: 10 },
];

const INTEGRATION_OPTIONS = [
  "In my morning routine",
  "At work or study",
  "In a relationship",
  "During a difficult moment",
  "In an evening review",
];

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function widgetPrompt(widget: PracticeSpec["widget"]): string {
  switch (widget) {
    case "knowledge":
      return "Write what you know or recall about this, before looking anything up.";
    case "decision":
      return "Name the choice in front of you and one trade-off you see.";
    case "simulation":
      return "Describe the situation and one perspective that differs from your first take.";
    case "social":
      return "Write the exact words you would say in this real-world situation.";
    default:
      return "Write one honest line about what you are noticing.";
  }
}

export function PracticeSessionModal({
  practice,
  domain,
  adaptation,
  initialDraft = null,
  onClose,
  onComplete,
}: PracticeSessionModalProps) {
  const resume = initialDraft && initialDraft.practiceId === practice.id ? initialDraft : null;
  const reduceMotion = Boolean(useReducedMotion());
  useBodyScrollLock(true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [stage, setStage] = useState(resume ? resume.stage : 0);
  const [remaining, setRemaining] = useState(
    resume ? resume.remainingSec : adaptation.durationSec,
  );
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(resume ? resume.elapsedSec : 0);
  const [distractions, setDistractions] = useState(resume ? resume.distractions : 0);
  const [regions, setRegions] = useState<string[]>(resume ? resume.regions : []);
  const [movementSteps, setMovementSteps] = useState<string[]>(
    resume ? resume.movementSteps : [],
  );
  const [senses, setSenses] = useState<string[]>(resume ? resume.senses : []);
  const [practiceNote, setPracticeNote] = useState(resume ? resume.practiceNote : "");
  const [selfReport, setSelfReport] = useState<number | null>(
    resume ? resume.selfReport : null,
  );
  const [observeNote, setObserveNote] = useState(resume ? resume.observeNote : "");
  const [confidence, setConfidence] = useState(resume ? resume.confidence : 6);
  const [integration, setIntegration] = useState(resume ? resume.integration : "");

  useEffect(() => {
    if (stage < 1 || stage >= 5) return;
    writeDraft({
      practiceId: practice.id,
      stage,
      remainingSec: remaining,
      elapsedSec: elapsed,
      practiceNote,
      observeNote,
      selfReport,
      confidence,
      integration,
      distractions,
      regions,
      movementSteps,
      senses,
    });
  }, [
    practice.id,
    stage,
    remaining,
    elapsed,
    practiceNote,
    observeNote,
    selfReport,
    confidence,
    integration,
    distractions,
    regions,
    movementSteps,
    senses,
  ]);

  const levelDef = getLevelDef(practice.level);

  useEffect(() => {
    if (stage !== 2 || paused) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
      setElapsed((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, paused]);

  useEffect(() => {
    if (stage === 2 && remaining === 0) setStage(3);
  }, [stage, remaining]);

  useEffect(() => {
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialogRef.current;
    if (node) {
      const first = node.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href]',
      );
      (first ?? node).focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || event.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (stage === 0) onClose();
        else setConfirmClose(true);
        return;
      }
      if (event.key === " " || event.code === "Space") {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
          return;
        }
        if (stage === 2) {
          event.preventDefault();
          setPaused((value) => !value);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, stage]);

  const requestClose = () => {
    if (stage === 0) onClose();
    else setConfirmClose(true);
  };

  useEffect(() => {
    trackPracticeEvent("selected", {
      practiceId: practice.id,
      domainId: practice.domainId,
      level: practice.level,
      mode: adaptation.mode,
      minutes: adaptation.minutes,
      reason: adaptation.difficultyHint,
    });
  }, [
    practice.id,
    practice.domainId,
    practice.level,
    adaptation.mode,
    adaptation.minutes,
    adaptation.difficultyHint,
  ]);

  const observationCount = useMemo(() => {
    switch (practice.widget) {
      case "focus":
        return distractions;
      case "body":
        return regions.length;
      case "movement":
        return movementSteps.length;
      case "observation":
        return senses.length;
      default:
        return practiceNote.trim() ? 1 : 0;
    }
  }, [distractions, movementSteps.length, practice.widget, practiceNote, regions.length, senses.length]);

  const toggle = (list: string[], setList: (next: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item]);
  };

  const seal = () => {
    clearDraft();
    onComplete({
      practiceId: practice.id,
      selfReport: selfReport ?? 5,
      confidence,
      observations: observationCount,
      note: observeNote.trim() || practiceNote.trim(),
      integration,
      durationSec: Math.max(elapsed, 1),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-3 backdrop-blur-xl">
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="practice-session-title"
        tabIndex={-1}
        initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-primary/20 bg-card/95 shadow-2xl outline-none"
      >
        <header className="flex items-center justify-between border-b border-border/30 px-5 py-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.24em] text-primary/75">
              {domain.name} · {practice.level} · {levelDef.name}
            </p>
            <h2
              id="practice-session-title"
              className="truncate font-display text-base font-semibold text-foreground sm:text-lg"
            >
              {practice.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close practice"
            onClick={requestClose}
            className="rounded-full border border-border/40 p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex gap-1 px-5 pt-4">
          {STAGES.map((label, index) => (
            <div key={label} className="flex-1">
              <div
                className={cn(
                  "h-1 rounded-full transition-colors",
                  index <= stage ? "bg-primary" : "bg-border/50",
                )}
              />
              <span
                className={cn(
                  "mt-1 hidden text-[9px] uppercase tracking-wider sm:block",
                  index === stage ? "text-primary" : "text-muted-foreground/60",
                )}
              >
                {label}
              </span>
            </div>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {stage === 0 && (
            <motion.div
              key="arrival"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center py-8 text-center"
            >
              <div className="relative mb-6 flex h-36 w-36 items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.9, 0.5] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full bg-primary/20 blur-2xl"
                />
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-24 w-24 items-center justify-center rounded-full border border-primary/40 bg-gradient-to-br from-primary/40 via-primary/10 to-transparent text-4xl shadow-[0_0_60px_hsl(var(--primary)/0.3)]"
                >
                  <span aria-hidden>{domain.emoji}</span>
                </motion.div>
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-primary/75">
                {domain.name} · Level {practice.level}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-foreground">
                {practice.name}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {adaptation.reason} This session will take about {adaptation.minutes} min.
              </p>
              <Button
                className="mt-6"
                onClick={() => {
                  trackPracticeEvent("started", {
                    practiceId: practice.id,
                    domainId: practice.domainId,
                    level: practice.level,
                    mode: adaptation.mode,
                    minutes: adaptation.minutes,
                    reason: adaptation.difficultyHint,
                  });
                  setStage(1);
                }}
              >
                Begin <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {stage === 1 && (
            <motion.div
              key="understand"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-2"
            >
              <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
                <p className="text-[10px] uppercase tracking-[0.24em] text-primary/75">Objective</p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">{practice.objective}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/40 px-2 py-1">
                    <Clock className="h-3 w-3" /> {adaptation.minutes} min
                  </span>
                  <span className="rounded-full border border-border/40 px-2 py-1 capitalize">
                    {adaptation.mode} mode
                  </span>
                  {adaptation.short && (
                    <span className="rounded-full border border-primary/30 px-2 py-1 text-primary">
                      short version
                    </span>
                  )}
                  <span className="rounded-full border border-border/40 px-2 py-1 capitalize">
                    {practice.practiceType}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl border border-border/40 bg-background/40 p-4">
                <p className="text-[10px] uppercase tracking-[0.24em] text-primary/75">
                  How to practise
                </p>
                <ol className="mt-2 space-y-2">
                  {practice.instructions.map((instruction, index) => (
                    <li key={index} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-primary/30 text-[9px] text-primary">
                        {index + 1}
                      </span>
                      {instruction}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setStage(2)}>
                  Continue <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="experience"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-display text-primary">
                  <Sparkles className="h-4 w-4" />
                  {adaptation.short ? "Gentle short practice" : "Practice in progress"}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono text-lg text-foreground"
                    role="timer"
                    aria-label="Time remaining"
                  >
                    {formatTime(remaining)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPaused((value) => !value)}
                    aria-label={paused ? "Resume" : "Pause"}
                    aria-pressed={paused}
                    className="rounded-full border border-border/40 p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <span className="sr-only" aria-live="polite">
                {Math.ceil(remaining / 60)} minute{Math.ceil(remaining / 60) === 1 ? "" : "s"}{" "}
                remaining
              </span>

              {practice.widget === "focus" && (
                <FocusTimeline
                  elapsedSeconds={elapsed}
                  totalSeconds={adaptation.durationSec}
                  distractions={distractions}
                  reduceMotion={reduceMotion}
                  onDistraction={() => setDistractions((value) => value + 1)}
                />
              )}

              {practice.widget === "breath" && (
                <BreathPacer
                  elapsedSeconds={elapsed}
                  totalSeconds={adaptation.durationSec}
                  paused={paused}
                  reduceMotion={reduceMotion}
                />
              )}

              {practice.widget === "body" && (
                <BodyScanSequence
                  elapsedSeconds={elapsed}
                  totalSeconds={adaptation.durationSec}
                  regions={BODY_REGIONS}
                  selected={regions}
                  onToggle={(region) => toggle(regions, setRegions, region)}
                />
              )}

              {practice.widget === "movement" && (
                <MovementFlow
                  elapsedSeconds={elapsed}
                  totalSeconds={adaptation.durationSec}
                  steps={MOVEMENT_STEPS}
                  selected={movementSteps}
                  onToggle={(step) => toggle(movementSteps, setMovementSteps, step)}
                />
              )}

              {practice.widget === "observation" && (
                <SensesScan
                  elapsedSeconds={elapsed}
                  totalSeconds={adaptation.durationSec}
                  senses={SENSE_ITEMS}
                  selected={senses}
                  onToggle={(sense) => toggle(senses, setSenses, sense)}
                />
              )}

              {practice.widget !== "focus" &&
                practice.widget !== "breath" &&
                practice.widget !== "body" &&
                practice.widget !== "movement" &&
                practice.widget !== "observation" && (
                  <WritingPrompt
                    prompt={widgetPrompt(practice.widget)}
                    value={practiceNote}
                    onChange={setPracticeNote}
                  />
                )}

              <div className="flex items-center justify-between gap-2">
                {paused && <span className="text-[10px] text-primary/75">Paused</span>}
                <div className="ml-auto">
                  <Button onClick={() => setStage(3)}>
                    I am ready to observe <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="observe"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-2"
            >
              <h3 className="font-display text-base font-semibold text-foreground">
                What did you notice?
              </h3>
              <div className="grid gap-2">
                {OBSERVE_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={selfReport === option.score}
                    onClick={() => setSelfReport(option.score)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                      selfReport === option.score
                        ? "border-primary/60 bg-primary/10 text-foreground"
                        : "border-border/40 bg-background/30 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <textarea
                value={observeNote}
                onChange={(event) => setObserveNote(event.target.value)}
                rows={2}
                placeholder="One line you want to remember (optional)"
                className="w-full resize-none rounded-xl border border-border/40 bg-background/60 p-3 text-sm text-foreground outline-none focus:border-primary/50"
              />
              <div className="flex justify-end">
                <Button onClick={() => setStage(4)} disabled={selfReport === null}>
                  Continue <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 4 && (
            <motion.div
              key="integrate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-2"
            >
              <h3 className="font-display text-base font-semibold text-foreground">
                Bring it into life
              </h3>
              <p className="text-xs text-muted-foreground">
                Where will you let this practice continue today?
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {INTEGRATION_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={integration === option}
                    onClick={() => setIntegration(option)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                      integration === option
                        ? "border-primary/60 bg-primary/10 text-foreground"
                        : "border-border/40 bg-background/30 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-border/40 bg-background/30 p-4">
                <label className="flex items-center justify-between text-xs text-muted-foreground">
                  Confidence in what you noticed
                  <span className="font-medium text-foreground">{confidence}/10</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={confidence}
                  onChange={(event) => setConfidence(Number(event.target.value))}
                  className="mt-2 w-full accent-[hsl(var(--primary))]"
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setStage(5)} disabled={!integration}>
                  Save intention <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 5 && (
            <motion.div
              key="complete"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-3 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
                <Check className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-primary/75">
                  Experience complete
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-foreground">
                  {practice.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {domain.name} · {practice.level} · {levelDef.name}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-border/40 bg-background/30 p-3">
                  <p className="text-lg font-semibold text-foreground">{formatTime(elapsed)}</p>
                  <p className="text-[10px] text-muted-foreground">practised</p>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/30 p-3">
                  <p className="text-lg font-semibold text-foreground">{observationCount}</p>
                  <p className="text-[10px] text-muted-foreground">observations</p>
                </div>
                <div className="rounded-xl border border-border/40 bg-background/30 p-3">
                  <p className="text-lg font-semibold text-foreground">{confidence}/10</p>
                  <p className="text-[10px] text-muted-foreground">confidence</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Completion is evidence, not mastery. Your next recommendation will adapt to this
                sitting.
              </p>
              <Button className="w-full sm:w-auto" onClick={seal}>
                Seal Experience <Sparkles className="ml-1.5 h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </div>

        {confirmClose && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="leave-session-title"
            className="absolute inset-0 z-10 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm rounded-2xl border border-border/50 bg-card p-5 text-center shadow-xl">
              <h3
                id="leave-session-title"
                className="font-display text-base font-semibold text-foreground"
              >
                Leave this session?
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Your progress is saved as a draft — you can continue it later.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClose(false)}
                  className="rounded-full border border-primary/50 bg-primary/15 px-4 py-2 text-xs text-primary transition-colors hover:bg-primary/25"
                >
                  Keep going
                </button>
                <button
                  type="button"
                  onClick={() => {
                    trackPracticeEvent("abandoned", {
                      practiceId: practice.id,
                      domainId: practice.domainId,
                      level: practice.level,
                      minutes: elapsed,
                    });
                    onClose();
                  }}
                  className="rounded-full border border-border/40 px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Close · draft saved
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

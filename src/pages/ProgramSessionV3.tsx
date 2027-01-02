/**
 * Program Session v3 — one session of a universe program, run on the same
 * v3 stage as the orb sittings: overture → step stage (live step widget per
 * step) → closing → complete.
 *
 * Route: /app/programs-universe/:programId/:sessionIndex
 */

import { useCallback, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Award, Play, RotateCcw, Share2, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/design-system";
import { StepStageV3 } from "@/components/session-shell/v3/StepStageV3";
import { StepWidget } from "@/components/session-shell/widgets/StepWidget";
import { StepGuidance } from "@/components/session-shell/steps/StepGuidance";
import { resolveStepWidget } from "@/lib/session-shell/stepWidgets";
import { buildProgramSessions, getUniverseProgram } from "@/lib/programs/universe";
import { compileSession } from "@/lib/programs/universe/compiler";
import {
  bumpUniverseStreak,
  markUniverseSessionDone,
  readUniverseProgress,
  readUniverseStreak,
  setUniverseLast,
} from "@/lib/programs/universe/progress";
import { completeUniverseSession } from "@/lib/programs/universe/persistence";
import { shareUniverseCard } from "@/lib/programs/universe/shareCard";

/** Language code → BCP-47 for browser speech synthesis. */
const BCP47: Record<string, string> = {
  en: "en-US", hi: "hi-IN", sa: "hi-IN", ta: "ta-IN", te: "te-IN", kn: "kn-IN",
  ml: "ml-IN", mr: "mr-IN", gu: "gu-IN", bn: "bn-IN", pa: "pa-IN", or: "or-IN",
  as: "as-IN", ur: "ur-PK", ne: "ne-NP", si: "si-LK", sd: "sd-PK", ks: "ks-IN",
  kok: "kok-IN", mai: "hi-IN", tr: "tr-TR", fa: "fa-IR", ar: "ar-SA", he: "he-IL",
  de: "de-DE", fr: "fr-FR", es: "es-ES", it: "it-IT", pt: "pt-BR", ru: "ru-RU",
  ja: "ja-JP", zh: "zh-CN", ko: "ko-KR", id: "id-ID", sw: "sw-KE", yo: "yo-NG",
  ha: "ha-NG", el: "el-GR",
};

function speakText(text: string, langCode: string): boolean {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = BCP47[langCode] ?? "en-US";
    utter.rate = 0.9;
    utter.pitch = 1;
    synth.speak(utter);
    return true;
  } catch {
    return false;
  }
}

type Stage = "overture" | "run" | "complete";

export default function ProgramSessionV3() {
  const { programId = "", sessionIndex = "1" } = useParams();
  const navigate = useNavigate();

  const program = useMemo(() => getUniverseProgram(programId), [programId]);
  const sessions = useMemo(() => (program ? buildProgramSessions(program) : []), [program]);
  const sessionNo = Math.max(1, Math.min(sessions.length || 1, Number(sessionIndex) || 1));
  const session = sessions[sessionNo - 1] ?? null;
  const compiled = useMemo(
    () => (program && session ? compileSession(program, session, sessions) : null),
    [program, session, sessions],
  );
  const steps = compiled?.steps ?? [];

  const [stage, setStage] = useState<Stage>("overture");
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [streak, setStreak] = useState(() => readUniverseStreak().count);
  const [programDone, setProgramDone] = useState(false);
  const [listening, setListening] = useState(false);
  const startedAt = useRef(Date.now());

  const step = steps[stepIdx] ?? null;
  const resolved = useMemo(() => (step ? resolveStepWidget(step) : null), [step]);
  const anchorProgram = programId || "u00001";

  const finish = useCallback(() => {
    markUniverseSessionDone(anchorProgram, sessionNo);
    const nextStreak = bumpUniverseStreak();
    setStreak(nextStreak.count);
    setProgramDone(sessions.length > 0 && readUniverseProgress(anchorProgram).length >= sessions.length);
    setUniverseLast(anchorProgram, sessionNo < sessions.length ? sessionNo + 1 : sessionNo);
    if (program) {
      void completeUniverseSession({
        programId: program.id,
        sessionIndex: sessionNo,
        pathLabel: program.pathLabel,
        karmaLevelName: program.karmaLevelName,
      });
    }
    setStage("complete");
  }, [anchorProgram, sessionNo, sessions.length, program]);

  const toggleListen = useCallback(() => {
    if (listening) {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* ignore */
      }
      setListening(false);
      return;
    }
    if (!program || !step) return;
    const beats = (step.guidance?.beats ?? []).map((b) => b.detail).join(" ");
    const text = `${step.title}. ${step.prompt}. ${beats}`.slice(0, 1200);
    const ok = speakText(text, program.language);
    setListening(ok);
    if (ok) {
      window.speechSynthesis.addEventListener("end", () => setListening(false), { once: true });
    }
  }, [listening, program, step]);

  const handleStepComplete = useCallback(() => {
    setDoneSteps((prev) => (prev.includes(stepIdx) ? prev : [...prev, stepIdx]));
    if (stepIdx + 1 < steps.length) {
      setStepIdx(stepIdx + 1);
    } else {
      finish();
    }
  }, [stepIdx, steps.length, finish]);

  const restart = () => {
    setStepIdx(0);
    setDoneSteps([]);
    setPaused(false);
    startedAt.current = Date.now();
    setStage("run");
  };

  if (!program || !session) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-muted-foreground">This program session does not exist.</p>
        <Button onClick={() => navigate("/app/programs-universe")}>Back to the universe</Button>
      </div>
    );
  }

  const backToProgram = () => navigate(`/app/programs-universe?p=${program.id}`);
  const nextExists = sessionNo < sessions.length;

  /* ── Overture ── */
  if (stage === "overture") {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col bg-background text-foreground">
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <span
            aria-hidden="true"
            className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${program.coverGradient} text-2xl text-white shadow-xl`}
          >
            {program.icon}
          </span>
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Session {session.index} of {program.sessionCount} · {session.phase}
            </p>
            <h1 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">
              {program.title}
            </h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              {session.intent}
            </p>
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/80">
            {steps.length} {steps.length === 1 ? "step" : "steps"} · ~{session.targetMinutes} min ·{" "}
            {program.karmaLevelName}
          </p>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <Button
              onClick={() => {
                startedAt.current = Date.now();
                setUniverseLast(program.id, session.index);
                setStage("run");
              }}
              size="lg"
              className="w-full rounded-full"
            >
              <Play className="mr-2 h-4 w-4" /> Begin the sitting
            </Button>
            <Button variant="ghost" onClick={backToProgram} className="rounded-full">
              <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to program
            </Button>
          </div>
        </main>
      </div>
    );
  }

  /* ── Complete ── */
  if (stage === "complete") {
    const elapsedMin = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));
    return (
      <div className="fixed inset-0 z-[60] flex flex-col bg-background text-foreground">
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
          <span aria-hidden="true" className="text-4xl">
            ॐ
          </span>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            Session {session.index} of {program.sessionCount} sealed
          </p>
          <h1 className="font-display text-3xl leading-tight tracking-tight">
            {program.karmaLevelName} · {session.phase}
          </h1>
          <p className="text-sm text-muted-foreground">
            {steps.length} {steps.length === 1 ? "threshold" : "thresholds"} crossed in about{" "}
            {elapsedMin} min.
          </p>
          {streak > 0 ? (
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary">
              {streak}-day streak
            </p>
          ) : null}
          {programDone ? (
            <p className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-primary">
              Program complete — certificate ready
            </p>
          ) : null}
          <div className="flex w-full max-w-xs flex-col gap-2">
            {nextExists ? (
              <Button
                className="w-full rounded-full"
                onClick={() => navigate(`/app/programs-universe/${program.id}/${session.index + 1}`)}
              >
                Continue to session {session.index + 1}
              </Button>
            ) : (
              <Button className="w-full rounded-full" onClick={backToProgram}>
                Close the arc
              </Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                className="rounded-full"
                onClick={() =>
                  void shareUniverseCard(program, {
                    sessionIndex: session.index,
                    streak,
                    kind: "progress",
                  })
                }
              >
                <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share card
              </Button>
              <Button
                variant="secondary"
                className="rounded-full"
                disabled={!programDone}
                onClick={() =>
                  void shareUniverseCard(program, {
                    streak,
                    kind: "certificate",
                  })
                }
              >
                <Award className="mr-1.5 h-3.5 w-3.5" /> Certificate
              </Button>
            </div>
            <Button variant="ghost" className="rounded-full" onClick={backToProgram}>
              <ArrowLeft className="mr-1.5 h-4 w-4" /> Back to program
            </Button>
          </div>
        </main>
      </div>
    );
  }

  /* ── Live step stage ── */
  const labels = steps.map((s, i) => `Step ${i + 1}, ${s.title}`);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background/75 text-foreground backdrop-blur-[2px]">
      <main className="relative z-10 flex-1 overflow-y-auto">
        <StepStageV3
          index={stepIdx}
          total={steps.length}
          eyebrow={`Session ${session.index} of ${program.sessionCount} · Step ${stepIdx + 1} of ${steps.length}`}
          title={step?.title ?? "Settle"}
          line={step?.prompt}
          beats={step?.script}
          masterName={program.karmaLevelName}
          kind={step?.kind}
          family={resolved?.definition.family}
          seed={`${program.id}:${session.index}`}
          paused={paused}
          onPause={() => setPaused(true)}
          onResume={() => setPaused(false)}
          onOverflow={backToProgram}
          completed={doneSteps}
          skipped={[]}
          labels={labels}
        >
          {step && resolved ? (
            <>
              <StepWidget
                stageMode
                definition={resolved.definition}
                title={step.title}
                prompt={step.prompt}
                whyForYou={step.whyForYou}
                overrides={resolved.overrides}
                onComplete={handleStepComplete}
              />
              {step.guidance ? <StepGuidance guidance={step.guidance} /> : null}
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={toggleListen}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/60 px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {listening ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {listening ? "Stop listening" : `Listen in ${program.languageLabel}`}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                This step could not resolve its widget.
              </p>
              <Button variant="secondary" size="sm" onClick={handleStepComplete}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Continue
              </Button>
            </div>
          )}
        </StepStageV3>
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center">
        <button
          type="button"
          onClick={backToProgram}
          className="pointer-events-auto rounded-full border border-border/40 bg-background/70 px-4 py-1.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
        >
          Leave sitting
        </button>
      </div>
      <span className="sr-only">
        Session {session.index} of {program.sessionCount}. The current step widget is active.
      </span>
    </div>
  );
}

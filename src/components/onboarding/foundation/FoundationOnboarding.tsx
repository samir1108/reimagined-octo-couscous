/**
 * Foundation Onboarding v2 — orchestrator.
 *
 * Sequence:
 *   framingA → 12 questions → framingB → analysis → daily rhythm → onComplete
 *
 * Drafts are autosaved to localStorage so reload mid-flow resumes.
 */
import { useCallback, useMemo, useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import FramingScreen from "./FramingScreen";
import QuestionCard from "./QuestionCard";
import AnalysisReveal from "./AnalysisReveal";
import FoundationPathPicker from "./PathPicker";
import Day1CalibrationScreen from "./Day1CalibrationScreen";
import LifeDomainsScreen, { type LifeDomainsValue } from "./LifeDomainsScreen";
import BeliefsScreen from "./BeliefsScreen";
import StateCheckScreen, { type StateCheckValue } from "./StateCheckScreen";
import ObservationTaskScreen, { type ObservationTaskValue } from "./ObservationTaskScreen";
import PreferencesScreen, { type PreferencesValue } from "./PreferencesScreen";
import DoshaScreen from "./DoshaScreen";
import type { DoshaId } from "@/lib/wisdom/systems";
import { FOUNDATION_QUESTIONS, type PathId } from "@/lib/onboarding/foundationQuestions";
import { analyzeFoundation, type FoundationAnalysis, type FoundationAnswers } from "@/lib/onboarding/foundationAnalyzer";
import DailyRhythmOnboarding, { type DailyRhythmAnswers } from "@/components/onboarding/DailyRhythmOnboarding";
import { toast } from "sonner";

export interface FoundationResult {
  answers: FoundationAnswers;
  analysis: FoundationAnalysis;
  paths: { core: "observation"; secondary: PathId[] };
  rhythm: DailyRhythmAnswers;
}

interface Props {
  userId: string;
  onComplete: (result: FoundationResult) => void | Promise<void>;
}

type Phase =
  | "framingA"
  | "questions"
  | "life"
  | "beliefs"
  | "state"
  | "observation"
  | "dosha"
  | "preferences"
  | "framingB"
  | "analysis"
  | "paths"
  | "rhythm";

const draftKey = (uid: string) => `foundation_v2_draft_${uid}`;
const DEFAULT_RHYTHM: DailyRhythmAnswers = { wake_time: "06:30", sleep_time: "22:30" };

export default function FoundationOnboarding({ userId, onComplete }: Props) {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(draftKey(userId));
      if (!raw) return { answers: {} as FoundationAnswers };
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if ("answers" in parsed) {
        return parsed as {
          phase?: Phase;
          qIdx?: number;
          answers: FoundationAnswers;
          rhythm?: DailyRhythmAnswers;
          paths?: FoundationResult["paths"] | null;
        };
      }
      return { answers: parsed as FoundationAnswers };
    } catch {
      return { answers: {} as FoundationAnswers };
    }
  });
  const [phase, setPhase] = useState<Phase>(initial.phase ?? "framingA");
  const [qIdx, setQIdx] = useState(initial.qIdx ?? 0);
  const [answers, setAnswers] = useState<FoundationAnswers>(initial.answers);
  const [rhythm, setRhythm] = useState<DailyRhythmAnswers>(initial.rhythm ?? DEFAULT_RHYTHM);
  const [paths, setPaths] = useState<FoundationResult["paths"] | null>(initial.paths ?? null);
  const [savingRhythm, setSavingRhythm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(draftKey(userId), JSON.stringify({ phase, qIdx, answers, rhythm, paths }));
    } catch (error) {
      console.warn("Foundation onboarding draft could not be saved", error);
    }
  }, [answers, phase, paths, qIdx, rhythm, userId]);

  const total = FOUNDATION_QUESTIONS.length;
  const q = FOUNDATION_QUESTIONS[qIdx];

  const setAnswer = useCallback((v: string | number | string[]) => {
    setAnswers((curr) => ({ ...curr, [q.id]: v }));
  }, [q.id]);

  const next = useCallback(() => {
    if (qIdx < total - 1) setQIdx((i) => i + 1);
    else setPhase("life");
  }, [qIdx, total]);

  const back = useCallback(() => {
    if (qIdx > 0) setQIdx((i) => i - 1);
    else setPhase("framingA");
  }, [qIdx]);

  const analysis = useMemo<FoundationAnalysis | null>(() => {
    if (phase === "analysis" || phase === "paths" || phase === "rhythm") return analyzeFoundation(answers);
    return null;
  }, [answers, phase]);

  const answeredCount = Object.keys(answers).filter(k => {
    const v = answers[k];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) return false;
    return true;
  }).length;

  const lifeValue = useMemo<LifeDomainsValue>(() => {
    const domains = Array.isArray(answers.life_domains) ? (answers.life_domains as string[]) : [];
    const ratings: Record<string, number> = {};
    for (const k of Object.keys(answers)) {
      if (k.startsWith("domain_score_")) {
        ratings[k.slice("domain_score_".length)] = Number(answers[k]) || 3;
      }
    }
    return {
      domains,
      ratings,
      values: Array.isArray(answers.values) ? (answers.values as string[]) : [],
      intention: typeof answers.intention_30d === "string" ? answers.intention_30d : "",
    };
  }, [answers]);

  const beliefValue = useMemo<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(answers)) {
      if (k.startsWith("belief_") && typeof v === "number") out[k] = v;
    }
    return out;
  }, [answers]);

  const stateValue = useMemo<StateCheckValue>(
    () => ({
      energy: typeof answers.state_energy === "number" ? answers.state_energy : null,
      stress: typeof answers.state_stress === "number" ? answers.state_stress : null,
      sleep: typeof answers.state_sleep === "number" ? answers.state_sleep : null,
      mood: typeof answers.state_mood === "number" ? answers.state_mood : null,
      sleepHours: typeof answers.state_sleep_hours === "string" ? answers.state_sleep_hours : null,
    }),
    [answers],
  );

  const obsValue = useMemo<ObservationTaskValue>(
    () => ({
      taps: typeof answers.obs_taps === "number" ? answers.obs_taps : 0,
      drift: typeof answers.obs_drift === "string" ? answers.obs_drift : "",
      sensation: typeof answers.obs_sensation === "string" ? answers.obs_sensation : "",
      thought: typeof answers.obs_thought === "string" ? answers.obs_thought : "",
      emotion: typeof answers.obs_emotion === "string" ? answers.obs_emotion : "",
    }),
    [answers],
  );

  const doshaValue = useMemo<Record<string, DoshaId>>(() => {
    const out: Record<string, DoshaId> = {};
    for (const k of Object.keys(answers)) {
      if (!k.startsWith("dosha_")) continue;
      const v = answers[k];
      if (v === "vata" || v === "pitta" || v === "kapha") out[k.slice("dosha_".length)] = v;
    }
    return out;
  }, [answers]);

  const preferencesValue = useMemo<PreferencesValue>(
    () => ({
      whyNow: Array.isArray(answers.why_now) ? (answers.why_now as string[]) : [],
      mode: typeof answers.preferred_mode === "string" ? answers.preferred_mode : "",
      minutes: typeof answers.daily_minutes === "number" ? answers.daily_minutes : null,
      tone: typeof answers.tone === "string" ? answers.tone : "",
      energyPeak: typeof answers.energy_peak === "string" ? answers.energy_peak : "",
      shadowPick: typeof answers.archetype_shadow_pick === "string" ? answers.archetype_shadow_pick : "",
    }),
    [answers],
  );

  const handlePathsComplete = useCallback((paths: { core: "observation"; secondary: PathId[] }) => {
    setPaths(paths);
    setPhase("rhythm");
  }, []);

  const handleRhythmContinue = useCallback(async () => {
    if (!paths || savingRhythm) return;
    setSavingRhythm(true);
    try {
      await onComplete({
        answers,
        analysis: analysis ?? analyzeFoundation(answers),
        paths,
        rhythm,
      });
      try {
        localStorage.removeItem(draftKey(userId));
      } catch (error) {
        console.warn("Foundation onboarding draft could not be cleared", error);
      }
    } catch (error) {
      console.error("Foundation onboarding save failed", error);
      toast.error("We couldn't save your routine yet. Please try again.");
    } finally {
      setSavingRhythm(false);
    }
  }, [analysis, answers, onComplete, paths, rhythm, savingRhythm, userId]);

  return (
    <AnimatePresence mode="wait">
      {phase === "framingA" && (
        <Day1CalibrationScreen key="framingA" onNext={() => setPhase("questions")} />
      )}

      {phase === "questions" && (
        <QuestionCard
          key={`q-${q.id}`}
          question={q}
          index={qIdx}
          total={total}
          value={answers[q.id]}
          canBack={qIdx > 0 || true}
          onAnswer={setAnswer}
          onNext={next}
          onBack={back}
        />
      )}

      {phase === "life" && (
        <LifeDomainsScreen
          key="life"
          value={lifeValue}
          onChange={(v) => {
            setAnswers((curr) => {
              const next: FoundationAnswers = {
                ...curr,
                life_domains: v.domains,
                values: v.values,
                intention_30d: v.intention,
              };
              for (const k of Object.keys(next)) if (k.startsWith("domain_score_")) delete next[k];
              for (const [id, score] of Object.entries(v.ratings)) next[`domain_score_${id}`] = score;
              return next;
            });
          }}
          onNext={() => setPhase("beliefs")}
          onBack={() => {
            setPhase("questions");
            setQIdx(total - 1);
          }}
        />
      )}

      {phase === "beliefs" && (
        <BeliefsScreen
          key="beliefs"
          value={beliefValue}
          onChange={(v) => setAnswers((curr) => ({ ...curr, ...v }))}
          onNext={() => setPhase("state")}
          onBack={() => setPhase("life")}
        />
      )}

      {phase === "state" && (
        <StateCheckScreen
          key="state"
          value={stateValue}
          onChange={(v) => {
            setAnswers((curr) => {
              const next: FoundationAnswers = { ...curr };
              if (v.energy !== null) next.state_energy = v.energy;
              if (v.stress !== null) next.state_stress = v.stress;
              if (v.sleep !== null) next.state_sleep = v.sleep;
              if (v.mood !== null) next.state_mood = v.mood;
              if (v.sleepHours !== null) next.state_sleep_hours = v.sleepHours;
              return next;
            });
          }}
          onNext={() => setPhase("observation")}
          onBack={() => setPhase("beliefs")}
        />
      )}

      {phase === "observation" && (
        <ObservationTaskScreen
          key="observation"
          value={obsValue}
          onChange={(v) => {
            setAnswers((curr) => ({
              ...curr,
              obs_taps: v.taps,
              obs_drift: v.drift,
              obs_sensation: v.sensation,
              obs_thought: v.thought,
              obs_emotion: v.emotion,
            }));
          }}
          onNext={() => setPhase("dosha")}
          onBack={() => setPhase("state")}
        />
      )}

      {phase === "dosha" && (
        <DoshaScreen
          key="dosha"
          value={doshaValue}
          onChange={(v) => {
            setAnswers((curr) => {
              const next: FoundationAnswers = { ...curr };
              for (const k of Object.keys(next)) if (k.startsWith("dosha_")) delete next[k];
              for (const [id, dosha] of Object.entries(v)) next[`dosha_${id}`] = dosha;
              return next;
            });
          }}
          onNext={() => setPhase("preferences")}
          onBack={() => setPhase("observation")}
        />
      )}

      {phase === "preferences" && (
        <PreferencesScreen
          key="preferences"
          value={preferencesValue}
          onChange={(v) => {
            setAnswers((curr) => ({
              ...curr,
              why_now: v.whyNow,
              preferred_mode: v.mode,
              daily_minutes: v.minutes ?? 0,
              tone: v.tone,
              energy_peak: v.energyPeak,
              archetype_shadow_pick: v.shadowPick,
            }));
          }}
          onNext={() => setPhase("framingB")}
          onBack={() => setPhase("dosha")}
        />
      )}

      {phase === "framingB" && (
        <FramingScreen
          key="framingB"
          eyebrow="Building your foundation"
          title="This is your foundation."
          body={`What you just gave me becomes your starting band.\n\nOver the next days I'll keep recalibrating — this isn't a test, it's a first photograph.`}
          cta="See what I see"
          onNext={() => setPhase("analysis")}
          progressLabel={`Step 3 of 4`}
        />
      )}

      {phase === "analysis" && analysis && (
        <AnalysisReveal
          key="analysis"
          analysis={analysis}
          onNext={() =>
            handlePathsComplete({ core: "observation", secondary: analysis.suggestedSecondary.slice(0, 3) })
          }
        />
      )}
      {phase === "rhythm" && (
        <DailyRhythmOnboarding
          name=""
          value={rhythm}
          onChange={setRhythm}
          onContinue={handleRhythmContinue}
          saving={savingRhythm}
        />
      )}
    </AnimatePresence>
  );
}

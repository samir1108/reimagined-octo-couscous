import type { ComponentType, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/design-system";
import { SealDock } from "./SealDock";
import { trackWidget } from "@/lib/session-shell/widgets/telemetry";
import { applyVariant } from "@/lib/session-shell/widgets/variants";
import { summarizeTelemetry } from "@/lib/session-shell/widgets/telemetry";
import { copyFor, copyVariantIndex, saveCarry } from "@/lib/session-shell/widgets/copy";
import { Reveal, SilenceBeat } from "@/components/session-shell/kit/atoms";
import { saveLifecycle } from "@/lib/session-shell/widgets/lifecycle";
import { KitGuided, KitObservation, KitSelection, KitWriting } from "@/components/session-shell/kit/molecules";
import { LivingMindWidget } from "@/components/session-shell/widgets/rich/LivingMindWidget";
import { GapWidget } from "@/components/session-shell/widgets/rich/GapWidget";
import { ReactionReplayWidget } from "@/components/session-shell/widgets/rich/ReactionReplayWidget";
import { InnerWeatherWidget } from "@/components/session-shell/widgets/rich/InnerWeatherWidget";
import { DialogueVideoWidget } from "@/components/session-shell/widgets/rich/DialogueVideoWidget";
import { WalkWidget } from "@/components/session-shell/widgets/rich/WalkWidget";
import {
  Activity,
  BedDouble,
  Brain,
  CheckCircle2,
  Cloud,
  Flame,
  Footprints,
  Heart,
  Leaf,
  Moon,
  Music,
  Sparkles,
  Target,
  Users,
  Wind,
  Zap,
  type LucideProps,
} from "lucide-react";
import {
  FAMILY_META,
  type StepWidgetDefinition,
  type StepWidgetResult,
  type WidgetEngine,
} from "@/lib/session-shell/widgets/types";
import {
  AudioPlayer,
  BodyMapWidget,
  BreathHoldTimer,
  BreathingOrb,
  EmotionWheel,
  ExperimentInterface,
  InquiryScreen,
  IntentionSetter,
  JapCounter,
  ObservationScreen,
  RatingSlider,
  ReflectionScreen,
  SelectionCards,
  TimerWidget,
  VisualizationCanvas,
} from "./index";
import { WritingWidget } from "./WritingWidget";
import { ChecklistWidget } from "./ChecklistWidget";
import { GuidedPracticeWidget, type GuidedPhase } from "./GuidedPracticeWidget";
import { AmbientToneWidget } from "./AmbientToneWidget";
import { ChatObservationWidget } from "./ChatObservationWidget";
import { GenericStepWidget } from "./GenericStepWidget";
import { V2WidgetBridge } from "./V2WidgetBridge";
import { parseWidgetSpec } from "@/lib/session-shell/widgets/spec";
import {
  isSealable,
  completionRequirement,
  qualityFromProgress,
} from "@/lib/session-shell/widgets/completion";

const FAMILY_ICON: Record<string, ComponentType<LucideProps>> = {
  stillness: Sparkles,
  breath: Wind,
  body: Activity,
  heart: Heart,
  mind: Brain,
  shadow: Cloud,
  devotion: Flame,
  sound: Music,
  movement: Footprints,
  energy: Zap,
  nature: Leaf,
  focus: Target,
  sleep: BedDouble,
  integration: CheckCircle2,
  relational: Users,
  challenge: Flame,
};

type Config = Record<string, unknown>;

function cfg(definition: StepWidgetDefinition, overrides?: Config): Config {
  return { ...definition.config, ...(overrides ?? {}) };
}

function num(config: Config, key: string, fallback: number): number {
  const value = Number(config[key]);
  return Number.isFinite(value) ? value : fallback;
}

function text(config: Config, key: string, fallback = ""): string {
  const value = config[key];
  return typeof value === "string" ? value : fallback;
}

function bool(config: Config, key: string, fallback = false): boolean {
  const value = config[key];
  return typeof value === "boolean" ? value : fallback;
}

function list(config: Config, key: string): string[] {
  const value = config[key];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export interface StepWidgetProps {
  definition: StepWidgetDefinition;
  /** Step-level copy wins over catalog copy. */
  title?: string;
  prompt?: string;
  whyForYou?: string;
  overrides?: Config;
  done?: boolean;
  onComplete?: (result: StepWidgetResult) => void;
  onSkip?: () => void;
  /** Render engine only — for embedding inside an existing card. */
  bare?: boolean;
  /**
   * V3 stage mode — the stage owns the surface, title and chrome.
   * Hides the chip row, the inner card, the title block and the skip button.
   */
  stageMode?: boolean;
}

export function StepWidget({
  definition,
  title,
  prompt,
  whyForYou,
  overrides,
  done,
  onComplete,
  onSkip,
  bare,
  stageMode,
}: StepWidgetProps) {
  const applied = applyVariant(
    cfg(definition, overrides),
    definition.id,
    summarizeTelemetry()
      .filter((row) => row.widgetId === definition.id)
      .map((row) => ({
        variant: row.variantA >= row.variantB ? ("a" as const) : ("b" as const),
        started: row.started,
        completed: row.completed,
      })),
  );
  const config = applied.config;
  const variant = applied.variant;
  const copy = copyFor(definition, undefined, undefined, copyVariantIndex(definition.id));
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    setIntro(true);
    const timer = window.setTimeout(() => setIntro(false), (copy.silenceSeconds ?? 2) * 1000 + 800);
    return () => window.clearTimeout(timer);
  }, [definition.id, copy.silenceSeconds]);
  const meta = FAMILY_META[definition.family];
  const Icon = FAMILY_ICON[definition.family] ?? Sparkles;
  const duration = Math.max(1, num(config, "durationSeconds", definition.durationSeconds));

  // Telemetry: started on mount, completed on finish, skipped on skip, and
  // abandoned if the step unmounts without either. Local-only, no PII.
  const startedRef = useRef<number>(Date.now());
  const settledRef = useRef(false);
  useEffect(() => {
    startedRef.current = Date.now();
    settledRef.current = false;
    trackWidget({ widgetId: definition.id, engine: definition.engine, kind: "started", variant });
    saveLifecycle(definition.id, "active");
    return () => {
      if (!settledRef.current) {
        trackWidget({
          widgetId: definition.id,
          engine: definition.engine,
          kind: "abandoned",
          variant,
          activeMs: Date.now() - startedRef.current,
        });
      }
    };
  }, [definition.id, definition.engine, variant]);

  // Shared seal: engines that support it register their completion here, and
  // the shell owns the hold gesture. Auto-ending engines never register.
  // The inventory lives in widgets/completion.ts so it can be tested.
  const sealable = isSealable(definition.engine);
  const sealRef = useRef<(() => void) | null>(null);
  const [sealReady, setSealReady] = useState(false);
  const registerSeal = useCallback((fn: (() => void) | null) => {
    sealRef.current = fn;
    setSealReady(Boolean(fn));
  }, []);

  useEffect(() => {
    sealRef.current = null;
    setSealReady(false);
  }, [definition.id]);

  // An AI-composed spec renders through the universal engine, so a session can
  // carry any step shape without shipping a bespoke component for it.
  const spec = parseWidgetSpec((config as { spec?: unknown }).spec);
  if (spec) {
    return (
      <GenericStepWidget
        spec={spec}
        durationSeconds={duration}
        onComplete={(payload, summary) =>
          finish(
            { ...payload, widgetId: "custom_spec" },
            summary,
          )
        }
      />
    );
  }
  const minutes = Math.max(1, Math.round(duration / 60));

  function finish(data: Record<string, unknown>, summary: string) {
    if (!settledRef.current) {
      settledRef.current = true;
      trackWidget({
        widgetId: definition.id,
        engine: definition.engine,
        kind: "completed",
        variant,
        activeMs: Date.now() - startedRef.current,
        durationSec: duration,
        qualityScore: Number(data.qualityScore) || undefined,
      });
      saveLifecycle(definition.id, "sealed");
    }
    // Continuity: a practice leaves one line behind for the next sitting.
    const carry = copy.carry || (typeof data.carry === "string" ? data.carry : "");
    if (carry) saveCarry(carry);
    onComplete?.({
      widgetId: definition.id,
      engine: definition.engine,
      data: { ...data, carry },
      summary,
    });
  }

  function skip(reason?: string) {
    if (!settledRef.current) {
      settledRef.current = true;
      trackWidget({
        widgetId: definition.id,
        engine: definition.engine,
        kind: "skipped",
        variant,
        activeMs: Date.now() - startedRef.current,
        skipReason: reason,
      });
      saveLifecycle(definition.id, "abandoned");
    }
    onSkip?.();
  }

  const engine = renderEngine({
    engine: definition.engine,
    config,
    duration,
    definition,
    title,
    prompt,
    whyForYou,
    done,
    finish,
    registerSeal,
    onReadyChange: setSealReady,
    requestSkip: skip,
    stageMode,
  });

  // Kit engines already render their own molecule frame, so the shell must not
  // wrap them a second time. Every other engine uses the shell frame below.
  const isKitEngine = ["guided", "observation", "writing", "selection"].includes(definition.engine);
  if (isKitEngine) {
    return (
      <>
        {engine}
        {onSkip && !done && !stageMode && (
          <div className="mt-5 flex justify-start">
            <Button variant="ghost" size="sm" onClick={skip} className="rounded-full text-muted-foreground hover:text-foreground">
              Skip this practice
            </Button>
          </div>
        )}
      </>
    );
  }

  const body = (
    <>
      {!stageMode && (
        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background/40 px-2.5 py-1">
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>
        <span className="rounded-full border border-border/40 px-2.5 py-1">{minutes} min</span>
        <span className="inline-flex items-center gap-1 rounded-full border border-border/40 px-2.5 py-1" aria-label={`Intensity ${definition.intensity} of 5`}>
          {[1, 2, 3, 4, 5].map((dot) => (
            <span
              key={dot}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${dot <= definition.intensity ? meta.accent : "bg-border/60"}`}
            />
          ))}
        </span>
        {done && <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-primary">Complete</span>}
      </div>
      )}

      {!bare && !stageMode && (
        <>
          <h2 className="mt-5 font-serif text-2xl leading-tight tracking-tight sm:text-3xl">
            {title ?? definition.label}
          </h2>
          <Reveal text={prompt ?? definition.description} className="mt-2 max-w-prose text-sm leading-relaxed text-foreground/90" />
          {whyForYou && <p className="mt-1 text-xs italic text-foreground/60">— {whyForYou}</p>}
        </>
      )}

      <div
        className={
          bare || stageMode
            ? stageMode
              ? "mt-1"
              : "mt-3"
            : "mt-6 rounded-3xl border border-border/40 bg-card/80 p-5 shadow-[0_18px_60px_-28px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-7"
        }
      >
        <SilenceBeat seconds={copy.silenceSeconds ?? 2} label="Settle" onDone={() => setIntro(false)} className={intro ? "" : "hidden"} />

        {engine}
      </div>

      {sealable && !done && (
        <SealDock
          ready={sealReady}
          onSeal={() => sealRef.current?.()}
          aside={completionRequirement(definition.engine)}
        />
      )}

      {definition.note && (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground/70">Note — {definition.note}</p>
      )}

      {onSkip && !done && !stageMode && (
        <div className="mt-5 flex justify-start">
          <Button variant="ghost" size="sm" onClick={skip} className="rounded-full text-muted-foreground hover:text-foreground">
            Skip this practice
          </Button>
        </div>
      )}
    </>
  );

  if (bare || stageMode) return body;

  return (
    <div className="relative mx-auto w-full max-w-2xl px-6 pb-10 lg:max-w-3xl xl:max-w-4xl">
      <div className="pointer-events-none absolute inset-x-0 -top-24 -z-10 mx-auto h-72 max-w-2xl lg:max-w-3xl xl:max-w-4xl">
        <div className={`h-full w-full rounded-full bg-gradient-to-br ${meta.tint} blur-3xl opacity-70`} />
      </div>
      <div className="mb-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${meta.accent} animate-pulse`} />
        Practice · {meta.label}
      </div>
      {body}
    </div>
  );
}

/**
 * An engine's own score, if it reported one. `Number()` would coerce missing,
 * null and text into a number that looks like a score, so this checks first.
 */
function qualityScoreFromPayload(payload: Record<string, unknown>): number | undefined {
  const raw = payload.qualityScore;
  if (typeof raw !== "number" || !Number.isFinite(raw)) return undefined;
  return raw;
}

function renderEngine({
  engine,
  config,
  duration,
  definition,
  title,
  prompt,
  whyForYou,
  done,
  finish,
  registerSeal,
  onReadyChange,
  requestSkip,
  stageMode,
}: {
  engine: WidgetEngine;
  config: Config;
  duration: number;
  definition: StepWidgetDefinition;
  title?: string;
  prompt?: string;
  whyForYou?: string;
  done?: boolean;
  finish: (data: Record<string, unknown>, summary: string) => void;
  registerSeal?: (complete: (() => void) | null) => void;
  onReadyChange?: (ready: boolean) => void;
  requestSkip: () => void;
  stageMode?: boolean;
}): ReactNode {
  // Flagship rich experiences replace their generic engine renderers.
  // Keyed on CORE catalog ids (the live 300): legacy rows route to core
  // defaults, so legacy ids here would never fire.
  if (definition.id === "thought_label_thought") {
    return (
      <LivingMindWidget
        durationSeconds={duration}
        prompt={prompt}
        onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.released ?? 0)} released`)}
      />
    );
  }
  if (definition.id === "observe_gap") {
    return (
      <GapWidget
        prompt={prompt}
        onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.fate ?? "")}`)}
      />
    );
  }
  if (definition.id === "write_three_beats") {
    return (
      <ReactionReplayWidget
        prompt={prompt}
        onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.alt ?? "")}`)}
      />
    );
  }
  if (definition.id === "emotion_noticing_emotion") {
    return (
      <InnerWeatherWidget
        prompt={prompt}
        onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.condition ?? "")}`)}
      />
    );
  }
  if (definition.engine === "dialogue_video") {
    return (
      <DialogueVideoWidget
        prompt={prompt}
        turns={list(config, "turns")}
        onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.turns ?? 0)} turns`)}
      />
    );
  }
  if (definition.engine === "walk") {
    return (
      <WalkWidget
        prompt={prompt}
        minMinutes={num(config, "minMinutes", 5)}
        onComplete={(payload) =>
          finish(
            payload,
            `${definition.label} · ${((Number(payload.meters) || 0) / 1000).toFixed(2)} km · ${payload.seconds}s`,
          )
        }
      />
    );
  }

  switch (engine) {
    case "timer":
      return (
        <TimerWidget
          bare
          durationSeconds={duration}
          mode={(text(config, "mode", "countdown") as "countdown" | "stopwatch" | "interval")}
          intervalSeconds={num(config, "intervalSeconds", 0) || undefined}
          showOrb={bool(config, "showOrb", true)}
          showPhase={bool(config, "showPhase", false)}
          gentleBell={bool(config, "gentleBell", true)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.elapsedSeconds}s`)}
        />
      );

    case "breath":
      return (
        <BreathingOrb
          bare
          durationSeconds={duration}
          pattern={(text(config, "pattern", "natural") as "natural" | "box" | "4-7-8" | "coherent")}
          inhaleSeconds={num(config, "inhaleSeconds", 0) || undefined}
          holdSeconds={num(config, "holdSeconds", 0) || undefined}
          exhaleSeconds={num(config, "exhaleSeconds", 0) || undefined}
          pauseSeconds={num(config, "pauseSeconds", 0) || undefined}
          showPhaseText={bool(config, "showPhaseText", true)}
          showOrb={bool(config, "showOrb", true)}
          soundEnabled={bool(config, "soundEnabled", false)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.cycles} cycles`)}
        />
      );

    case "breath_hold":
      return (
        <BreathHoldTimer
          rounds={num(config, "rounds", 4)}
          inhaleSeconds={num(config, "inhaleSeconds", 4)}
          holdSeconds={num(config, "holdSeconds", 4)}
          exhaleSeconds={num(config, "exhaleSeconds", 4)}
          restSeconds={num(config, "restSeconds", 2)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.completedRounds} rounds`)}
        />
      );

    case "observation":
      return (
        <KitObservation
          bare={stageMode}
          definition={definition}
          durationSeconds={duration}
          title={title}
          prompt={prompt}
          whyForYou={whyForYou}
          focus={(text(config, "focus", "open") as "thoughts" | "emotions" | "sensations" | "sounds" | "breath" | "open")}
          anchor={(text(config, "anchor", "dot") as "dot" | "flame" | "sky" | "none")}
          allowLogging={bool(config, "allowLogging", true)}
          categories={list(config, "categories")}
          showTimer={bool(config, "showTimer", true)}
          showCounter={bool(config, "showCounter", true)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.count} noticed`)}
        />
      );

    case "body_map":
      return (
        <BodyMapWidget
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}showLabels={bool(config, "showLabels", true)}
          interactive={bool(config, "interactive", true)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.selectedRegion ?? "whole body"}`)}
        />
      );

    case "inquiry":
      return (
        <InquiryScreen
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}question={text(config, "question", definition.description)}
          durationSeconds={duration}
          contemplationSeconds={num(config, "contemplationSeconds", Math.min(duration, 90))}
          allowReflection={bool(config, "allowReflection", true)}
          showTimer={bool(config, "showTimer", true)}
          onComplete={(payload) => finish(payload, `${definition.label} · reflected=${payload.reflected}`)}
        />
      );

    case "selection":
      return (
        <KitSelection
          bare={stageMode}
          definition={definition}
          durationSeconds={duration}
          title={title}
          prompt={prompt}
          whyForYou={whyForYou}
          options={(config.options as { id: string; label: string; description?: string; icon?: string }[]) ?? [
            { id: "yes", label: "Yes" },
            { id: "no", label: "No" },
          ]}
          allowMultiple={bool(config, "allowMultiple", false)}
          showAsCards={bool(config, "showAsCards", true)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${String(payload.selection)}`)}
        />
      );

    case "rating":
      return (
        <RatingSlider
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}min={num(config, "min", 1)}
          max={num(config, "max", 10)}
          step={num(config, "step", 1)}
          labels={(config.labels as Record<number, string>) ?? {}}
          prompt={text(config, "prompt", definition.description)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.value}/10`)}
        />
      );

    case "jap":
      return (
        <JapCounter
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}targetCount={num(config, "targetCount", 108)}
          mantra={text(config, "mantra", "Om")}
          showMala={bool(config, "showMala", true)}
          soundEnabled={bool(config, "soundEnabled", false)}
          vibrationEnabled={bool(config, "vibrationEnabled", false)}
          showProgress={bool(config, "showProgress", true)}
          allowCustomMantra={bool(config, "allowCustomMantra", false)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.count} repetitions`)}
        />
      );

    case "audio": {
      const src = text(config, "src");
      if (src) {
        return (
          <AudioPlayer
          src={src}
            title={text(config, "title", definition.label)}
            loop={bool(config, "loop", false)}
            playbackRate={num(config, "playbackRate", 1)}
            onComplete={(payload) => finish(payload, `${definition.label} · ${payload.listenedSeconds}s`)}
          />
        );
      }
      return (
        <AmbientToneWidget
          tone={(text(config, "tone", "bowl") as "bowl" | "drone" | "binaural" | "noise" | "rain")}
          durationSeconds={duration}
          volume={num(config, "volume", 0.3)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.listenedSeconds}s`)}
        />
      );
    }

    case "visualization":
      return (
        <VisualizationCanvas
          bare
          durationSeconds={duration}
          prompt={text(config, "prompt", definition.description)}
          script={(config.script as { text: string; durationSeconds: number; pauseAfter?: boolean }[]) ?? undefined}
          showTimer={bool(config, "showTimer", true)}
          background={(text(config, "background", "black") as "black" | "starfield" | "guru-bg" | "gradient")}
          onComplete={(payload) =>
            finish(
              {
                ...payload,
                // The image ran its full script, which is a real completion.
                qualityScore:
                  qualityScoreFromPayload(payload) ??
                  qualityFromProgress(payload.completed ? 1 : 0, 1),
              },
              `${definition.label} · ${payload.durationSec}s`,
            )
          }
        />
      );

    case "experiment":
      return (
        <ExperimentInterface
          bare
          durationSeconds={duration}
          instruction={text(config, "instruction", definition.description)}
          steps={(config.steps as { instruction: string; durationSeconds: number; prompt?: string; inputType?: "none" | "text" | "selection" | "rating"; inputConfig?: Record<string, unknown> }[]) ?? []}
          showTimer={bool(config, "showTimer", true)}
          onComplete={(payload) =>
            finish(
              {
                ...payload,
                // The reader worked N of M steps; that ratio is the quality
                // signal telemetry was missing.
                qualityScore:
                  qualityScoreFromPayload(payload) ??
                  qualityFromProgress(payload.completedSteps, steps.length),
              },
              `${definition.label} · ${payload.completedSteps} steps`,
            )
          }
        />
      );

    case "reflection":
      return (
        <ReflectionScreen
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}
          durationSeconds={duration}
          prompt={text(config, "prompt", definition.description)}
          guidedQuestions={[...new Set(list(config, "guidedQuestions").map((q) => q.trim()).filter((q) => q.length > 0))]}
          allowJournaling={bool(config, "allowJournaling", true)}
          showTimer={bool(config, "showTimer", false)}
          minChars={Number(config.minChars ?? 20) || 20}
          placeholder={typeof config.placeholder === "string" ? config.placeholder : undefined}
          integrationPrompt={text(config, "integrationPrompt") || undefined}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.responses.length} responses`)}
        />
      );

    case "emotion":
      return (
        <EmotionWheel
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}emotions={list(config, "emotions").length ? list(config, "emotions") : undefined}
          allowIntensity={bool(config, "allowIntensity", true)}
          prompt={text(config, "prompt", definition.description)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.emotion} @ ${payload.intensity}`)}
        />
      );

    case "intention":
      return (
        <IntentionSetter
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}prompt={text(config, "prompt", definition.description)}
          placeholder={text(config, "placeholder") || undefined}
          maxLength={num(config, "maxLength", 200)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.text.slice(0, 60)}`)}
        />
      );

    case "writing":
      return (
        <KitWriting
          bare={stageMode}
          definition={definition}
          durationSeconds={duration}
          title={title}
          prompt={prompt}
          whyForYou={whyForYou}
          prompts={list(config, "prompts").length ? list(config, "prompts") : [definition.description]}
          placeholder={text(config, "placeholder", "Write without editing…")}
          minChars={num(config, "minChars", 20)}
          maxChars={num(config, "maxChars", 4000)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.characters} chars`)}
        />
      );

    case "checklist":
      return (
        <ChecklistWidget
          bare
          externalSeal
          registerSeal={registerSeal}
          onReadyChange={onReadyChange}items={list(config, "items")}
          minSelections={num(config, "minSelections", 1)}
          prompt={text(config, "prompt") || undefined}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.count} checked`)}
        />
      );

    case "guided":
      return (
        <KitGuided
          bare={stageMode}
          definition={definition}
          durationSeconds={duration}
          title={title}
          prompt={prompt}
          whyForYou={whyForYou}
          phases={(config.phases as GuidedPhase[]) ?? [{ label: definition.label, seconds: duration }]}
          autoStart={bool(config, "autoStart", false)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.durationSec}s`)}
        />
      );

    case "ambient":
      return (
        <AmbientToneWidget
          bare
          tone={(text(config, "tone", "bowl") as "bowl" | "drone" | "binaural" | "noise" | "rain")}
          durationSeconds={duration}
          volume={num(config, "volume", 0.3)}
          carrierHz={num(config, "carrierHz", 200)}
          beatHz={num(config, "beatHz", 10)}
          onComplete={(payload) => finish(payload, `${definition.label} · ${payload.listenedSeconds}s`)}
        />
      );

    case "v2":
      return (
        <V2WidgetBridge
          v2Id={text(config, "v2Id", definition.id.replace(/^v2:/, ""))}
          onComplete={(data, summary) => finish(data, summary)}
          onSkip={requestSkip}
        />
      );

    case "chat":
      return (
        <ChatObservationWidget
          focus={text(config, "focus", "open")}
          opener={text(config, "opener") || undefined}
          probes={list(config, "probes")}
          maxTurns={num(config, "maxTurns", 6)}
          tallyLabel={text(config, "tallyLabel", "observations")}
          closingLine={text(config, "closingLine") || undefined}
          durationSeconds={duration}
          done={done}
          onComplete={(payload) =>
            finish(
              payload,
              `${definition.label} · ${payload.turns} ${payload.turns === 1 ? "turn" : "turns"}`,
            )
          }
        />
      );

    default:
      return (
        <div className="py-6 text-center text-sm text-muted-foreground">
          This practice is not wired yet.
        </div>
      );
  }
}







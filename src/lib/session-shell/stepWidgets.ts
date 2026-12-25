/**
 * Resolves the interactive widget that completes a session step.
 *
 * Priority:
 *   1. `step.params.widgetId` — the composer named a catalog widget explicitly.
 *   2. Kind default — session steps map to an authored catalog widget.
 *   3. Practice family default — `practice` steps resolve by their family,
 *      e.g. `bhakti` → japa and `tantra` → body inquiry.
 *
 * All step kinds use the same widget runtime; former chat steps map to
 * structured, non-chat widgets.
 */

import { getStepWidget } from "./widgets/catalog";
import { getV2BridgeDefinition } from "./widgets/v2Bridge";
import { parseWidgetSpec, specSummary } from "./widgets/spec";
import type { StepWidgetDefinition, WidgetFamily } from "./widgets/types";
import type { SessionStep, StepKind } from "./types";

export type StepWidgetSource = "explicit" | "kind" | "family" | "fallback";

export interface ResolvedStepWidget {
  definition: StepWidgetDefinition;
  /** Step-driven config merged over the catalog defaults. */
  overrides: Record<string, unknown>;
  source: StepWidgetSource;
}

/** Every session kind resolves to a structured, non-chat step widget. */
const KIND_DEFAULT_WIDGET: Record<Exclude<StepKind, "practice">, string> = {
  "wisdom-read": "session_reflection_choice",
  breathwork: "breath_natural",
  journal: "write_free_page",
  "micro-act": "action_micro_act",
  reflection: "session_reflection_choice",
  "guide-chat": "conversation_listen",
  "temple-chat": "conversation_listen",
  witness: "open_observation_attention",
  silent_sit: "open_observation_attention",
  body_scan: "body_scan_sensation",
  gratitude: "gratitude_detail_effort",
  loving_kindness: "emotion_self_metta",
  forgiveness: "emotion_self_forgiveness",
  movement: "move_weight_shift",
  walking: "move_mindful_walk",
  yoga_asana: "body_scan_sensation",
  sound_bath: "sound_observation_sound",
  mantra: "japa_count_effort",
  visualization: "sense_imagery_place",
  scripture: "session_reflection_choice",
  affirmation: "japa_custom",
  contemplation: "self_inquiry_thought",
  noticing: "thought_label_thought",
  stretching: "body_stretch",
  tai_chi: "move_tai_chi_shift",
  balance: "move_balance_option",
  free_write: "write_free_page",
  plan: "action_if_then",
};

/** Practice families emitted by the composer → catalog widget. */
const FAMILY_DEFAULT_WIDGET: Record<string, string> = {
  observation: "open_observation_attention",
  witnessing: "open_observation_attention",
  breath_awareness: "breath_natural",
  body_awareness: "body_scan_sensation",
  bhakti: "japa_count_effort",
  karma: "action_micro_act",
  jnana: "neti_neti_attention",
  raja: "open_observation_attention",
  kriya: "breath_count_to_ten",
  tantra: "inquiry_body_sensation",
  // The deterministic ingredient bank names its families differently. These
  // aliases are what stop every local practice step from falling through to
  // the generic witness timer.
  breath: "breath_natural",
  body: "body_scan_sensation",
  witness: "open_observation_attention",
  inquiry: "self_inquiry_thought",
  self_inquiry: "self_inquiry_thought",
  neti_neti: "neti_neti_attention",
  mantra: "japa_count_effort",
  devotion: "japa_custom",
  loving_kindness: "emotion_self_metta",
  gratitude: "gratitude_detail_effort",
  contemplation: "self_inquiry_thought",
  selfless_action: "action_micro_act",
  movement: "move_weight_shift",
  walking: "move_mindful_walk",
  trataka: "sense_soft_gaze",
  kapalbhati: "breath_count_to_ten",
};

/** "Breath Awareness" / "self-inquiry" → "breath_awareness" / "self_inquiry". */
function familyKey(raw: unknown): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const COPY_KEYS = [
  "pattern",
  "prompts",
  "questions",
  "question",
  "items",
  "minSelections",
  "mantra",
  "phrase",
  "targetCount",
  "phases",
  "script",
  "background",
  "placeholder",
  "minChars",
  "guidedQuestions",
  "tone",
  "focus",
  "categories",
  "intervalSeconds",
  "mode",
  "showOrb",
  "showTimer",
  "showPhaseText",
  "autoStart",
  "tallyLabel",
  "closingLine",
] as const;

function stepDurationSeconds(step: SessionStep): number {
  const params = (step.params ?? {}) as Record<string, unknown>;
  const explicit =
    Number(params.durationSeconds) || Number(step.durationSeconds) || 0;
  if (explicit > 0) return explicit;
  return Math.max(60, Math.round((Number(step.est_minutes) || 1) * 60));
}

function buildOverrides(
  step: SessionStep,
  definition: StepWidgetDefinition,
): Record<string, unknown> {
  const params = (step.params ?? {}) as Record<string, unknown>;
  const overrides: Record<string, unknown> = {
    ...((params.config as Record<string, unknown> | undefined) ?? {}),
    durationSeconds: stepDurationSeconds(step),
  };

  for (const key of COPY_KEYS) {
    const value = params[key];
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value) && value.length === 0) continue;
    overrides[key] = value;
  }

  // `exercise` is the composer's instruction for a practice cell.
  if (typeof params.exercise === "string" && params.exercise.trim()) {
    overrides.prompt = params.exercise.trim();
  }

  // Step content wins over catalog copy where the engine displays text.
  const passage =
    typeof params.passage === "string" ? params.passage : step.prompt || "";
  if (step.kind === "scripture" && passage.trim()) {
    overrides.prompt = passage.trim();
  }

  if (overrides.script === undefined) {
    const scenes = Array.isArray(params.scenes)
      ? (params.scenes as unknown[]).filter((scene): scene is string => typeof scene === "string")
      : [];
    if (scenes.length) {
      const slice = Math.max(1, Math.round(stepDurationSeconds(step) / scenes.length));
      overrides.script = scenes.map((text) => ({ text, durationSeconds: slice }));
    }
  }

  if (definition.engine === "jap" && overrides.mantra === undefined) {
    const phrase = params.mantra || params.phrase || params.text;
    overrides.mantra =
      typeof phrase === "string" && phrase.trim() ? phrase.trim() : step.title;
  }

  if (definition.engine === "inquiry" && overrides.question === undefined) {
    overrides.question = params.exercise || step.prompt || step.title;
  }

  if (definition.engine === "writing" && overrides.prompts === undefined) {
    const prompts = Array.isArray(params.questions)
      ? (params.questions as unknown[]).map(String)
      : (step.script ?? []).slice(0, 3);
    if (prompts.length) overrides.prompts = prompts;
  }

  if (definition.engine === "reflection" && overrides.guidedQuestions === undefined) {
    const questions = Array.isArray(params.questions)
      ? (params.questions as unknown[]).map(String)
      : (step.script ?? []).slice(0, 3);
    if (questions.length) overrides.guidedQuestions = questions;
  }

  return overrides;
}

export function resolveStepWidget(step: SessionStep, forcedWidgetId?: string | null): ResolvedStepWidget | null {
  const params = (step.params ?? {}) as Record<string, unknown>;

  // An AI-composed declarative spec outranks everything: it is the step's own
  // shape, validated before it can render. This is what makes steps unbounded —
  // the composer can describe a practice the catalog has never seen.
  const spec = parseWidgetSpec(params.widgetSpec ?? params.spec);
  if (spec) {
    const family = (familyKey(params.family) || "stillness") as WidgetFamily;
    return {
      definition: {
        id: "custom_spec",
        label: spec.title,
        family,
        engine: "custom",
        description: specSummary(spec),
        durationSeconds: spec.seconds,
        intensity: spec.intensity ?? 1,
        tags: ["spec", family, "custom"],
        config: { spec, durationSeconds: spec.seconds },
        note: spec.safety,
      },
      overrides: { durationSeconds: spec.seconds },
      source: "explicit",
    };
  }

  // The reader's own choice wins over the plan: if they picked a practice for
  // this step in the chooser, that is the practice they get.
  if (forcedWidgetId) {
    const forced = getStepWidget(forcedWidgetId);
    if (forced) {
      return { definition: forced, overrides: buildOverrides(step, forced), source: "explicit" };
    }
    const forcedV2 = getV2BridgeDefinition(forcedWidgetId);
    if (forcedV2) {
      return { definition: forcedV2, overrides: buildOverrides(step, forcedV2), source: "explicit" };
    }
  }

  const explicitId = typeof params.widgetId === "string" ? params.widgetId : null;
  if (explicitId) {
    const named = getStepWidget(explicitId);
    if (named) {
      return { definition: named, overrides: buildOverrides(step, named), source: "explicit" };
    }
    const namedV2 = getV2BridgeDefinition(explicitId);
    if (namedV2) {
      return { definition: namedV2, overrides: buildOverrides(step, namedV2), source: "explicit" };
    }
  }

  const kindId = KIND_DEFAULT_WIDGET[step.kind];
  if (kindId) {
    const definition = getStepWidget(kindId);
    if (definition) {
      return { definition, overrides: buildOverrides(step, definition), source: "kind" };
    }
  }

  if (step.kind === "practice") {
    const family = familyKey(params.family);
    const familyId = FAMILY_DEFAULT_WIDGET[family];
    if (familyId) {
      const definition = getStepWidget(familyId);
      if (definition) {
        return { definition, overrides: buildOverrides(step, definition), source: "family" };
      }
    }
  }

  const fallback = getStepWidget("session_reflection_choice");
  return fallback
    ? { definition: fallback, overrides: buildOverrides(step, fallback), source: "fallback" }
    : null;
}

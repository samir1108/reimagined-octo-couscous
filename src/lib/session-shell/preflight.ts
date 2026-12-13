/**
 * Preflight — a session is validated before it can be held.
 *
 * A sitting is legitimate only when every step resolves, the count fits its
 * mode, it closes inside the time contract (±10%), no copy breaks the tone
 * rules, and safety permits the shape. Invalid sittings are repaired, never
 * silently replaced.
 */

import { resolveStepWidget } from "./stepWidgets";
import { parseWidgetSpec } from "./widgets/spec";
import { isAmbientPreset, resolveAmbientPreset } from "./ambientPresets";
import type { SessionMode, SessionPlan, SessionStep } from "./types";
import {
  MODE_LIMITS,
  budgetWindow,
  deriveSessionMode,
  fitsBudget,
  planSeconds,
} from "./sessionMode";

export type PreflightSeverity = "info" | "warn" | "error";

export interface PreflightIssue {
  code: string;
  message: string;
  stepIndex?: number;
  severity: PreflightSeverity;
}

export interface PreflightRepair {
  id: "shorten" | "trim" | "single" | "drop_invalid" | "simplify_spec" | "ambient_default";
  label: string;
  detail: string;
}

export interface PreflightResult {
  ok: boolean;
  mode: SessionMode;
  steps: SessionStep[];
  totalSeconds: number;
  issues: PreflightIssue[];
  repairs: PreflightRepair[];
}

const MAX_STEPS = 24;
const MIN_STEP_SECONDS = 15;
const MAX_STEP_SECONDS = 1800;
const BANNED_COPY = /!|streak|level up|beat your|perfect score|failed/i;

function secondsOf(step: SessionStep): number {
  const explicit = Number(step.durationSeconds) || 0;
  if (explicit > 0) return explicit;
  return Math.max(MIN_STEP_SECONDS, Math.round((Number(step.est_minutes) || 1) * 60));
}

/**
 * A step is faithful when what it *names* is what resolves. The runtime always
 * lands on a widget, so a null result is impossible; silent substitution is the
 * real failure. Named-but-substituted is unresolved.
 */
function stepIsFaithful(step: SessionStep): boolean {
  const params = (step.params ?? {}) as Record<string, unknown>;
  const resolved = resolveStepWidget(step);
  if (!resolved) return false;
  if (typeof params.widgetId === "string" && params.widgetId.length > 0) {
    return resolved.source === "explicit" && resolved.definition.id === params.widgetId;
  }
  if (typeof params.family === "string" && params.family.length > 0) {
    return resolved.definition.family === params.family;
  }
  return true;
}

export function preflightSessionPlan(
  plan: SessionPlan | null | undefined,
  opts: { mode?: SessionMode; budgetSeconds?: number } = {},
): PreflightResult {
  const issues: PreflightIssue[] = [];
  const repairs: PreflightRepair[] = [];
  const mode = opts.mode ?? plan?._meta?.mode ?? deriveSessionMode(plan?.steps?.length ?? 0);
  const budgetSeconds = opts.budgetSeconds ?? plan?._meta?.budgetSeconds;

  if (!plan || typeof plan !== "object") {
    return {
      ok: false,
      mode,
      steps: [],
      totalSeconds: 0,
      issues: [{ code: "no_plan", message: "No sitting was composed.", severity: "error" }],
      repairs: [],
    };
  }

  const steps = Array.isArray(plan.steps) ? plan.steps : [];

  // Every step must resolve to a curated widget or a valid composed spec.
  const unresolved: number[] = [];
  steps.forEach((step, index) => {
    const spec = (step.params ?? {}).widgetSpec ?? (step.params ?? {}).spec;
    if (spec !== undefined) {
      if (!parseWidgetSpec(spec)) {
        issues.push({
          code: "invalid_spec",
          message: `Step ${index + 1} carries a malformed composed spec.`,
          stepIndex: index,
          severity: "error",
        });
        repairs.push({
          id: "simplify_spec",
          label: "Use the family practice",
          detail: `Step ${index + 1} waits on the catalog instead of the broken spec.`,
        });
      }
    }
    if (!stepIsFaithful(step)) {
      unresolved.push(index);
      issues.push({
        code: "unresolved_step",
        message: `Step ${index + 1} names a practice that does not exist.`,
        stepIndex: index,
        severity: "error",
      });
    }
  });
  if (unresolved.length > 0) {
    repairs.push({
      id: "drop_invalid",
      label: "Remove unopened steps",
      detail: `${unresolved.length} step${unresolved.length === 1 ? "" : "s"} would not open.`,
    });
  }

  // Count: absolute limits first, then the mode's own shape.
  if (steps.length === 0) {
    issues.push({ code: "empty", message: "The sitting has nothing to practice.", severity: "error" });
    repairs.push({ id: "single", label: "Open one practice", detail: "Compose a single practice instead." });
  }
  if (steps.length > MAX_STEPS) {
    issues.push({
      code: "too_long",
      message: `A sitting holds at most ${MAX_STEPS} steps.`,
      severity: "error",
    });
    repairs.push({ id: "trim", label: "Trim the arc", detail: `Keep the first ${MAX_STEPS} steps.` });
  }

  const limits = MODE_LIMITS[mode];
  if (steps.length > limits.max) {
    issues.push({
      code: "mode_too_many",
      message: `${limits.label} holds at most ${limits.max} step${limits.max === 1 ? "" : "s"}.`,
      severity: "error",
    });
    repairs.push({ id: "trim", label: `Trim to ${limits.max}`, detail: "Close the arc earlier." });
  }
  if (steps.length < limits.min) {
    issues.push({
      code: "mode_too_few",
      message: `${limits.label} asks for at least ${limits.min} step${limits.min === 1 ? "" : "s"}.`,
      severity: "error",
    });
    repairs.push({ id: "single", label: "Sit with one practice", detail: "One complete practice is a full sitting." });
  }

  // Durations.
  steps.forEach((step, index) => {
    const seconds = secondsOf(step);
    if (seconds < MIN_STEP_SECONDS || seconds > MAX_STEP_SECONDS) {
      issues.push({
        code: "step_duration",
        message: `Step ${index + 1} runs ${seconds}s outside the 15s–30m window.`,
        stepIndex: index,
        severity: "warn",
      });
    }
  });

  // The room is part of the sitting: a preset the engine cannot open is caught
  // here, before the reader holds.
  if (plan._meta?.ambient && !isAmbientPreset(plan._meta.ambient.preset)) {
    issues.push({
      code: "ambient_preset",
      message: "The room names an atmosphere that does not exist.",
      severity: "warn",
    });
    repairs.push({
      id: "ambient_default",
      label: "Open the default room",
      detail: `Use ${resolveAmbientPreset(null)} instead.`,
    });
  }

  const totalSeconds = planSeconds(steps);

  // Time is a contract: ±10% of what the reader chose.
  if (typeof budgetSeconds === "number" && Number.isFinite(budgetSeconds) && budgetSeconds > 0) {
    const window = budgetWindow(budgetSeconds);
    if (totalSeconds > window.max) {
      issues.push({
        code: "over_budget",
        message: `The sitting runs ${Math.round(totalSeconds / 60)} min against a ${Math.round(budgetSeconds / 60)} min promise.`,
        severity: "error",
      });
      repairs.push({ id: "shorten", label: "Honour the time", detail: `Close inside ${Math.round(window.max / 60)} min.` });
    } else if (totalSeconds < window.min) {
      issues.push({
        code: "under_budget",
        message: `The sitting closes early at ${Math.round(totalSeconds / 60)} min.`,
        severity: "info",
      });
    }
  }

  // Safety verdict overrides aesthetics. `rest_only` is a safety verdict too —
  // the session engine treats it as blocked, so preflight must as well, or a
  // rest-only sitting ships as a valid one.
  const verdict = plan._meta?.safety;
  if (verdict === "hold" || verdict === "refer" || verdict === "rest_only") {
    // A blocked verdict is satisfied by an already rest-shaped sitting: one
    // gentle step. Without this shape test the "single" repair could never
    // clear its own error (the verdict persists on meta), so every safety
    // hold threw instead of shipping rest.
    if (steps.length > 1) {
      issues.push({
        code: "safety_blocked",
        message: "Safety holds this sitting. Grounding or rest only.",
        severity: "error",
      });
      repairs.push({ id: "single", label: "Rest only", detail: "One gentle practice, no witnessing." });
    } else {
      issues.push({
        code: "safety_rest",
        message: "Safety verdict held — resting shape in place.",
        severity: "info",
      });
    }
  }

  // Tone rules are structural, not cosmetic.
  const copyBlob = [
    plan.intent,
    plan.intro,
    ...steps.flatMap((step) => [step.title, step.prompt ?? "", ...(step.script ?? [])]),
  ]
    .filter(Boolean)
    .join(" \n ");
  if (BANNED_COPY.test(copyBlob)) {
    issues.push({
      code: "copy_violation",
      message: "The copy uses exclamation marks, streaks, scores, or gamified language.",
      severity: "error",
    });
  }

  const ok = !issues.some((issue) => issue.severity === "error");
  return { ok, mode, steps, totalSeconds, issues, repairs };
}

/**
 * Apply the least invasive repair. Returns the shaped plan plus the repair id
 * that was used, so the shell can say what changed.
 */
export function applyPreflightRepair(
  plan: SessionPlan,
  repairId: PreflightRepair["id"],
  opts: { mode?: SessionMode; budgetSeconds?: number } = {},
): { plan: SessionPlan; mode: SessionMode } {
  const mode = opts.mode ?? plan._meta?.mode ?? deriveSessionMode(plan.steps?.length ?? 0);
  let steps = [...(plan.steps ?? [])];

  switch (repairId) {
    case "drop_invalid":
      steps = steps.filter((step) => stepIsFaithful(step));
      break;
    case "trim":
      steps = steps.slice(0, MODE_LIMITS[mode].max);
      break;
    case "single":
      steps = steps.slice(0, 1);
      break;
    case "simplify_spec":
      steps = steps.map((step) => {
        if (!step.params) return step;
        const params = { ...(step.params as Record<string, unknown>) };
        delete params.widgetSpec;
        delete params.spec;
        return { ...step, params };
      });
      break;
    case "ambient_default":
      plan = {
        ...plan,
        _meta: {
          ...(plan._meta ?? {}),
          ambient: {
            preset: resolveAmbientPreset(null),
            volume: plan._meta?.ambient?.volume ?? 0.35,
            muted: plan._meta?.ambient?.muted ?? false,
          },
        },
      };
      break;
    case "shorten": {
      // Shave the last step's seconds until the plan fits the window.
      const budget = opts.budgetSeconds ?? plan._meta?.budgetSeconds ?? planSeconds(steps);
      const max = budgetWindow(budget).max;
      while (steps.length > 1 && planSeconds(steps) > max) {
        const last = steps[steps.length - 1];
        const current = secondsOf(last);
        const overflow = planSeconds(steps) - max;
        if (current - overflow >= MIN_STEP_SECONDS) {
          steps[steps.length - 1] = {
            ...last,
            durationSeconds: current - overflow,
            est_minutes: Math.max(1, Math.round((current - overflow) / 60)),
          };
          break;
        }
        steps.pop();
      }
      break;
    }
  }

  const nextMode = mode === "sequence" && steps.length === 1 ? "single" : mode;
  const next: SessionPlan = {
    ...plan,
    steps,
    _meta: {
      ...(plan._meta ?? {}),
      mode: nextMode,
      budgetSeconds: opts.budgetSeconds ?? plan._meta?.budgetSeconds,
    },
  };
  return { plan: next, mode: nextMode };
}
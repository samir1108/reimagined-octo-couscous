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
  id: "shorten" | "trim" | "single" | "drop_invalid" | "simplify_spec" | "ambient_default" | "clean_copy";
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
  const blocked = verdict === "hold" || verdict === "refer" || verdict === "rest_only" || verdict === "crisis";
  if (blocked) {
    const crisis = verdict === "crisis";
    if (!crisis && steps.length > 1) {
      // A blocked verdict is satisfied by an already rest-shaped sitting: one
      // gentle step. Without this shape test the "single" repair could never
      // clear its own error (the verdict persists on meta), so every safety
      // hold threw instead of shipping rest.
      issues.push({
        code: "safety_blocked",
        message: "Safety holds this sitting. Grounding or rest only.",
        severity: "error",
      });
      repairs.push({ id: "single", label: "Rest only", detail: "One gentle practice, no witnessing." });
    } else if (!crisis) {
      issues.push({
        code: "safety_rest",
        message: "Safety verdict held — resting shape in place.",
        severity: "info",
      });
    }

    // Semantic safety, not just shape: every step under a blocked verdict has
    // to actually be a gentle grounding practice. A one-step sitting that is
    // an inquiry, a journal, a breath-hold or a demanding widget is not rest.
    let unsafe = 0;
    steps.forEach((step, index) => {
      const resolved = resolveStepWidget(step);
      const widget = resolved?.definition;
      const widgetSafe = Boolean(widget) && widget.engine !== "breath_hold" && (widget.intensity ?? 5) <= 2;
      const kindSafe = GROUNDING_KINDS.has(String(step.kind));
      if (!kindSafe || !widgetSafe) {
        unsafe += 1;
        issues.push({
          code: "safety_non_grounding",
          message: `Step ${index + 1} is not a gentle grounding practice; safety requires rest only.`,
          stepIndex: index,
          severity: "error",
        });
      }
    });
    if (unsafe > 0 && !repairs.some((repair) => repair.id === "single")) {
      // One repair per plan, not one per duplicated rule: the "single" repair
      // already keeps a gentle grounding step when one exists.
      repairs.push({
        id: "single",
        label: "Ground the sitting",
        detail: "Keep one gentle grounding practice; drop witnessing, inquiry and strenuous work.",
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
    repairs.push({
      id: "clean_copy",
      label: "Soften the copy",
      detail: "Remove exclamation marks and gamified words.",
    });
  }

  const ok = !issues.some((issue) => issue.severity === "error");
  return { ok, mode, steps, totalSeconds, issues, repairs };
}

const GROUNDING_KINDS = new Set([
  "breathwork",
  "body_scan",
  "silent_sit",
  "practice",
  "noticing",
  "contemplation",
  "walking",
  "movement",
  "stretching",
]);

const CLEAN_COPY = (text: string): string =>
  text
    .replace(/!/g, ".")
    .replace(/\bstreaks?\b/gi, "continuity")
    .replace(/\blevel up\b/gi, "grow")
    .replace(/\bbeat your\b/gi, "meet your")
    .replace(/\bperfect score\b/gi, "honest reading")
    .replace(/\bfailed\b/gi, "missed");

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
    case "single": {
      // Under a blocked verdict the surviving step must be a gentler grounding
      // practice — the first step of an arc may be an inquiry or a witness that
      // safety forbade, and a one-step sitting must still be safe, not merely
      // alone.
      const verdict = plan._meta?.safety;
      const held = verdict === "hold" || verdict === "refer" || verdict === "rest_only" || verdict === "crisis";
      const safeGrounding = (candidate: SessionStep): boolean => {
        if (!GROUNDING_KINDS.has(String(candidate.kind))) return false;
        const widget = resolveStepWidget(candidate)?.definition;
        return Boolean(widget) && widget.engine !== "breath_hold" && (widget.intensity ?? 5) <= 2;
      };
      const grounding =
        steps.find(safeGrounding) ?? steps.find((candidate) => GROUNDING_KINDS.has(String(candidate.kind)));
      steps = held && grounding ? [grounding] : steps.slice(0, 1);
      break;
    }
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
      // Shave spare seconds off the longest step(s) first.
      const budget = opts.budgetSeconds ?? plan._meta?.budgetSeconds ?? planSeconds(steps);
      const max = budgetWindow(budget).max;
      let guard = 0;
      while (planSeconds(steps) > max && guard < 24) {
        guard += 1;
        const overflow = planSeconds(steps) - max;
        let idx = -1;
        let bestSpare = 0;
        for (let i = 0; i < steps.length; i += 1) {
          const spare = secondsOf(steps[i]) - MIN_STEP_SECONDS;
          if (spare > bestSpare) {
            bestSpare = spare;
            idx = i;
          }
        }
        if (idx < 0 || bestSpare <= 0) break;
        const step = steps[idx];
        const reduced = secondsOf(step) - Math.min(overflow, bestSpare);
        steps[idx] = {
          ...step,
          durationSeconds: reduced,
          est_minutes: Math.max(1, Math.round(reduced / 60)),
        };
      }
      // Still over: drop from the MIDDLE so the opener and the closer survive.
      let drops = 0;
      while (planSeconds(steps) > max && steps.length > 1 && drops < 24) {
        drops += 1;
        const index = steps.length > 2 ? Math.floor(steps.length / 2) : 0;
        steps.splice(index, 1);
      }
      break;
    }
    case "clean_copy": {
      // Tone violations are repaired locally rather than failing the sitting.
      plan = {
        ...plan,
        intent: CLEAN_COPY(plan.intent ?? ""),
        intro: CLEAN_COPY(plan.intro ?? ""),
        steps: steps.map((step) => ({
          ...step,
          title: step.title ? CLEAN_COPY(step.title) : step.title,
          prompt: step.prompt ? CLEAN_COPY(step.prompt) : step.prompt,
          script: step.script ? step.script.map(CLEAN_COPY) : step.script,
        })),
      };
      steps = plan.steps ?? steps;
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
/* ────────────────────────── FULL REPAIR PIPELINE ────────────────────────── */

const REPAIR_ORDER: PreflightRepair["id"][] = [
  "simplify_spec",
  "drop_invalid",
  "ambient_default",
  "clean_copy",
  "shorten",
  "trim",
  "single",
];

const SAFE_FALLBACK_STEP: SessionStep = {
  kind: "breathwork",
  title: "One natural breath",
  prompt: "Let the breath move on its own - in, and out.",
  script: ["Breathe in slowly.", "Let the exhale be longer.", "Rest."],
  durationSeconds: 60,
  est_minutes: 1,
  params: {},
};

function errorCountOf(result: PreflightResult): number {
  return result.issues.filter((issue) => issue.severity === "error").length;
}

function stripUnfaithfulNaming(step: SessionStep): SessionStep {
  const params = { ...((step.params ?? {}) as Record<string, unknown>) };
  delete params.widgetSpec;
  delete params.spec;
  if (typeof params.widgetId === "string") {
    const resolved = resolveStepWidget({ ...step, params });
    if (!(resolved && resolved.source === "explicit" && resolved.definition.id === params.widgetId)) {
      delete params.widgetId;
    }
  }
  if (typeof params.family === "string") {
    const resolved = resolveStepWidget({ ...step, params });
    if (!(resolved && resolved.definition.family === params.family)) {
      delete params.family;
    }
  }
  return { ...step, params };
}

function forceMinimalSafePlan(
  plan: SessionPlan,
  mode: SessionMode,
  budgetSeconds?: number,
): SessionPlan {
  const verdict = plan._meta?.safety;
  const blocked =
    verdict === "hold" || verdict === "refer" || verdict === "rest_only" || verdict === "crisis";

  let steps = (plan.steps ?? []).map(stripUnfaithfulNaming);

  steps = steps.map((step) => {
    const seconds = Math.min(
      MAX_STEP_SECONDS,
      Math.max(MIN_STEP_SECONDS, Math.round(secondsOf(step))),
    );
    return { ...step, durationSeconds: seconds, est_minutes: Math.max(1, Math.round(seconds / 60)) };
  });

  steps = steps.map((step) => ({
    ...step,
    title: CLEAN_COPY(step.title ?? "Settle"),
    prompt: step.prompt ? CLEAN_COPY(step.prompt) : step.prompt,
    script: step.script ? step.script.map(CLEAN_COPY) : step.script,
  }));

  if (blocked || steps.length === 0) {
    steps = [SAFE_FALLBACK_STEP];
  }
  if (mode === "single" && steps.length > 1) steps = steps.slice(0, 1);
  if (mode === "sequence" && steps.length < 2) {
    steps = [steps[0] ?? SAFE_FALLBACK_STEP, SAFE_FALLBACK_STEP];
  }
  if (steps.length > MAX_STEPS) steps = steps.slice(0, MAX_STEPS);

  let next: SessionPlan = {
    ...plan,
    intent: CLEAN_COPY(plan.intent ?? "Sitting"),
    intro: plan.intro ? CLEAN_COPY(plan.intro) : plan.intro,
    steps,
    _meta: {
      ...(plan._meta ?? {}),
      mode: deriveSessionMode(steps.length),
      ambient: {
        preset: isAmbientPreset(plan._meta?.ambient?.preset ?? "")
          ? plan._meta!.ambient!.preset
          : resolveAmbientPreset(null),
        volume: plan._meta?.ambient?.volume ?? 0.35,
        muted: plan._meta?.ambient?.muted ?? false,
      },
    },
  };

  if (typeof budgetSeconds === "number" && budgetSeconds > 0) {
    const max = budgetWindow(budgetSeconds).max;
    if (planSeconds(steps) > max) {
      const shortened = applyPreflightRepair(next, "shorten", {
        mode: next._meta?.mode,
        budgetSeconds,
      });
      next = shortened.plan;
    }
  }
  return next;
}

export interface RepairedPlan {
  plan: SessionPlan;
  mode: SessionMode;
  preflight: PreflightResult;
  repaired: boolean;
}

/**
 * Drive a plan to a shippable state.
 *
 * `preflightSessionPlan` reports issues and repairs; this runs them in order,
 * only keeps a repair that actually reduces errors, and — if the plan still
 * cannot pass — ships a minimal safe sitting rather than nothing at all.
 * Pass `safetyOnly: true` for a crisis plan: only a safety violation may
 * rewrite it.
 */
export function repairSessionPlan(
  initial: SessionPlan,
  opts: { mode?: SessionMode; budgetSeconds?: number; safetyOnly?: boolean } = {},
): RepairedPlan {
  let plan = initial;
  let mode = opts.mode ?? initial._meta?.mode ?? deriveSessionMode(initial.steps?.length ?? 0);
  const budgetSeconds = opts.budgetSeconds ?? initial._meta?.budgetSeconds;
  let result = preflightSessionPlan(plan, { mode, budgetSeconds });
  let repaired = false;

  for (let attempt = 0; !result.ok && attempt < 8; attempt += 1) {
    const allIds = Array.from(new Set(result.repairs.map((repair) => repair.id))).sort(
      (a, b) => REPAIR_ORDER.indexOf(a) - REPAIR_ORDER.indexOf(b),
    );
    const hasSafetyIssue = result.issues.some((issue) => issue.code.startsWith("safety_"));
    const ids = opts.safetyOnly ? (hasSafetyIssue ? (["single"] as PreflightRepair["id"][]) : []) : allIds;

    let progressed = false;
    for (const id of ids) {
      const applied = applyPreflightRepair(plan, id, { mode, budgetSeconds });
      const next = preflightSessionPlan(applied.plan, { mode: applied.mode, budgetSeconds });
      if (next.ok || errorCountOf(next) < errorCountOf(result)) {
        plan = applied.plan;
        mode = applied.mode;
        result = next;
        repaired = true;
        progressed = true;
        break;
      }
    }
    if (!progressed) break;
  }

  if (!result.ok && !opts.safetyOnly) {
    const fallback = forceMinimalSafePlan(plan, mode, budgetSeconds);
    const fallbackMode = deriveSessionMode(fallback.steps.length);
    const fallbackResult = preflightSessionPlan(fallback, { mode: fallbackMode, budgetSeconds });
    if (fallbackResult.ok || errorCountOf(fallbackResult) < errorCountOf(result)) {
      plan = fallback;
      mode = fallbackMode;
      result = fallbackResult;
      repaired = true;
    }
  }

  return { plan, mode, preflight: result, repaired };
}

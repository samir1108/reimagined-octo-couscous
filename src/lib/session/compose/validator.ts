/**
 * The draft validator.
 *
 * A sitting is legitimate only when it opens, closes, uses more than one way
 * of working, resolves to real widgets, and honours the time it promised.
 * These are the rules the library contract enforces on a curated session; here
 * they gate every generated one.
 */

import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { getEngine } from "./engines";
import type { SessionDraft, SessionInput, StepDraft } from "./types";

const MAX_STEPS = 24;
const MIN_STEP_SECONDS = 30;
const MAX_STEP_SECONDS = 1800;
/** Matches the preflight's tone rules: gamified language is a hard failure. */
const BANNED_COPY = /!|streak|level up|beat your|perfect score|failed/i;

export interface DraftIssue {
  code: string;
  message: string;
  stepIndex?: number;
  severity: "error" | "warn";
}

export interface DraftValidation {
  ok: boolean;
  issues: DraftIssue[];
}

function copyBlob(draft: SessionDraft): string {
  return [
    draft.title,
    draft.objective,
    draft.intro,
    draft.safety ?? "",
    ...draft.steps.flatMap((step) => [step.title, step.prompt, ...step.script, step.whyForYou, step.safety ?? ""]),
  ].join("\n");
}

function timeWindow(input: SessionInput | undefined, draft: SessionDraft): number | null {
  const budget = input?.budgetSeconds ?? (input?.minutes ? Math.round(input.minutes * 60) : null);
  if (typeof budget !== "number" || !Number.isFinite(budget) || budget <= 0) return null;
  return budget;
}

function checkStep(step: StepDraft, index: number, draft: SessionDraft, issues: DraftIssue[]): void {
  const at = (code: string, message: string, severity: "error" | "warn" = "error") =>
    issues.push({ code, message, stepIndex: index, severity });

  if (!step.title?.trim()) at("no_title", `Step ${index + 1} has no title.`);
  if (!step.prompt?.trim()) at("no_prompt", `Step ${index + 1} says nothing to the reader.`);
  if (!Array.isArray(step.script) || step.script.length < 2) {
    at("thin_script", `Step ${index + 1} needs at least two instructions.`);
  }
  if (!step.whyForYou?.trim()) at("no_why", `Step ${index + 1} cannot say why it is here.`);

  const widget = getStepWidget(step.widgetId);
  if (!widget) at("no_widget", `Step ${index + 1} names "${step.widgetId}", which is not in the catalog.`);
  else if (widget.id !== step.widgetId) {
    at("wrong_widget", `Step ${index + 1} named "${step.widgetId}" but resolves to "${widget.id}".`);
  }

  let supports = true;
  try {
    supports = getEngine(step.engine).supports(step.role);
  } catch {
    supports = false;
    at("no_engine", `Step ${index + 1} was written by engine "${step.engine}", which is not registered.`);
  }
  if (supports === false && !issues.some((issue) => issue.code === "no_engine" && issue.stepIndex === index)) {
    at("engine_cannot_role", `Step ${index + 1} asks ${step.engine} to carry a ${step.role} slot.`);
  }

  if (step.seconds < MIN_STEP_SECONDS || step.seconds > MAX_STEP_SECONDS) {
    at("bad_seconds", `Step ${index + 1} runs ${step.seconds}s, outside ${MIN_STEP_SECONDS}s–${MAX_STEP_SECONDS}s.`);
  }

  if (step.intensity < 1 || step.intensity > 5) {
    at("bad_intensity", `Step ${index + 1} carries an intensity outside 1–5.`, "warn");
  }

  if (draft.groundingOnly) {
    const allowedEngines = ["mapping", "body", "practice"];
    const allowedRoles = ["settle", "practice"];
    if (!allowedEngines.includes(step.engine)) {
      at("grounding_engine", `Grounding-only sits cannot use ${step.engine}.`);
    }
    if (!allowedRoles.includes(step.role)) {
      at("grounding_role", `Grounding-only sits cannot open a ${step.role} slot.`);
    }
  }
}

/**
 * Validate a whole sitting. An error means it must not be held as composed;
 * a warn is a quality note that still ships.
 */
export function validateDraft(draft: SessionDraft | null | undefined, input?: SessionInput): DraftValidation {
  const issues: DraftIssue[] = [];
  if (!draft || !Array.isArray(draft.steps) || draft.steps.length === 0) {
    return { ok: false, issues: [{ code: "no_steps", message: "A sitting needs at least one step.", severity: "error" }] };
  }

  const steps = draft.steps;
  if (steps.length > MAX_STEPS) {
    issues.push({ code: "too_many_steps", message: `A sitting holds at most ${MAX_STEPS} steps.`, severity: "error" });
  }

  // Shape: it opens without work and it closes without work. Arriving and
  // settling are both honest openings — a sleep arc does not arrive, it lets go.
  if (steps.length > 1) {
    const opener = steps[0].role;
    if (opener !== "arrive" && opener !== "settle" && !draft.groundingOnly) {
      issues.push({ code: "does_not_open", message: "A sitting opens with arrival, not work.", severity: "error" });
    }
    const closer = steps[steps.length - 1].role;
    const closes = closer === "integrate" || closer === "settle" || (draft.groundingOnly && closer === "practice");
    if (!closes) {
      issues.push({ code: "does_not_close", message: "A sitting closes with integration, not work.", severity: "error" });
    }
  }

  steps.forEach((step, index) => checkStep(step, index, draft, issues));

  // Repetition: same practice twice in a row is filler.
  for (let index = 1; index < steps.length; index += 1) {
    if (steps[index].widgetId === steps[index - 1].widgetId) {
      issues.push({
        code: "repeat_widget",
        message: `Steps ${index} and ${index + 1} run the same practice.`,
        stepIndex: index,
        severity: "error",
      });
    }
  }

  // Variety: four steps that only ever observe is one step stretched.
  if (steps.length >= 4 && new Set(steps.map((step) => step.engine)).size < 2) {
    issues.push({
      code: "no_engine_variety",
      message: "A multi-step sitting needs at least two engines.",
      severity: "error",
    });
  }

  // Time: the reader's promise is a contract.
  const budget = timeWindow(input, draft);
  if (budget !== null) {
    const total = draft.totalSeconds;
    if (total < budget * 0.9 || total > budget * 1.1) {
      issues.push({
        code: "budget",
        message: `The sitting runs ${Math.round(total / 60)} min against a ${Math.round(budget / 60)} min window.`,
        severity: "error",
      });
    }
  }

  // Mode: the draft's own mode wins when it honestly upgraded the request.
  const mode = input?.mode && !draft.modeOverridden ? input.mode : (draft.mode ?? null);
  if (mode === "single" && steps.length !== 1) {
    issues.push({ code: "mode_single", message: "One practice means one step.", severity: "error" });
  }
  if (mode === "sequence" && steps.length > 7) {
    issues.push({ code: "mode_sequence", message: "A sequence holds at most 7 steps.", severity: "error" });
  }
  if (mode === "open" && steps.length > MAX_STEPS) {
    issues.push({ code: "mode_open", message: "An open sitting holds at most 24 steps.", severity: "error" });
  }

  // Tone.
  if (BANNED_COPY.test(copyBlob(draft))) {
    issues.push({
      code: "copy_violation",
      message: "The copy uses exclamation marks or gamified language.",
      severity: "error",
    });
  }

  return { ok: !issues.some((issue) => issue.severity === "error"), issues };
}

/** True when the sitting can be held exactly as composed. */
export function draftIsValid(draft: SessionDraft | null | undefined, input?: SessionInput): boolean {
  return validateDraft(draft, input).ok;
}
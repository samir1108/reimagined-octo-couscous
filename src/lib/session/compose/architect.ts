/**
 * The architect — turns a reader's situation into a complete sitting.
 *
 * Pure and deterministic. Safety decides the arc, the arc decides the slots,
 * the slot decides the engine, and the engine decides the widget. The reader's
 * promised minutes are a contract: the sum of the steps lands inside ±10% and
 * every step is long enough to be real.
 *
 * Nothing here calls an LLM. The AI only rewrites the copy afterwards.
 */

import {
  ARC_ROLE_WEIGHTS,
  arcForInput,
  expandArc,
  getArc,
} from "./arcs";
import { STEP_ENGINES, enginesFor } from "./engines";
import { MODE_CAP } from "@/lib/session-shell/frameworks";
import { hashSeed } from "./seededRandom";
import type {
  SessionDraft,
  SessionInput,
  SlotContext,
  SlotRole,
  StepDraft,
  StepEngineId,
} from "./types";

// MODE_CAP is imported from session-shell/frameworks — the one step-count
// contract shared with the decider.

const MIN_STEP_SECONDS = 30;
const MAX_STEP_SECONDS = 1800;
const ROUND_TO = 15;
/** Budget under this is not a sitting worth composing. */
const MIN_BUDGET_SECONDS = 60;

function round15(value: number): number {
  return Math.max(MIN_STEP_SECONDS, Math.round(value / ROUND_TO) * ROUND_TO);
}

function clampSeconds(value: number): number {
  return Math.max(MIN_STEP_SECONDS, Math.min(MAX_STEP_SECONDS, round15(value)));
}

/** Weights make breathing steps longer than choosing steps. */
const WEIGHTS: Record<SlotRole, number> = ARC_ROLE_WEIGHTS;

function distributeSeconds(roles: SlotRole[], budget: number): number[] {
  if (roles.length === 0) return [];
  const totalWeight = roles.reduce((sum, role) => sum + (WEIGHTS[role] ?? 1), 0);
  const raw = roles.map((role) => (budget * (WEIGHTS[role] ?? 1)) / totalWeight);
  const seconds = raw.map((value) => clampSeconds(value));
  reconcile(seconds, roles, budget);
  return seconds;
}

/** Push the sum onto the budget, taking from and giving to the steps with room. */
function reconcile(seconds: number[], roles: SlotRole[], budget: number): void {
  let guard = 0;
  while (guard < 200) {
    const total = seconds.reduce((sum, value) => sum + value, 0);
    const drift = budget - total;
    if (drift === 0) return;
    const growing = drift > 0;
    // Change the step with the most room in the needed direction.
    const index = seconds.reduce((best, value, i) => {
      const room = growing ? MAX_STEP_SECONDS - value : value - MIN_STEP_SECONDS;
      const bestRoom = growing ? MAX_STEP_SECONDS - seconds[best] : seconds[best] - MIN_STEP_SECONDS;
      const better = growing ? room > bestRoom : room > bestRoom;
      return better ? i : best;
    }, 0);
    const step = ROUND_TO * (growing ? 1 : -1);
    const next = seconds[index] + step;
    const allowed = next >= MIN_STEP_SECONDS && next <= MAX_STEP_SECONDS;
    if (!allowed) {
      // Only one step with room: split the remaining difference across all.
      const perStep = Math.round(drift / seconds.length / ROUND_TO) * ROUND_TO;
      if (perStep === 0) return;
      const shifted = seconds.map((value) => clampSeconds(value + perStep));
      if (shifted.every((value, i) => value === seconds[i])) return;
      seconds.splice(0, seconds.length, ...shifted);
      continue;
    }
    seconds[index] = next;
    guard += 1;
  }
}

/** Force steps back toward their slot targets until the total fits the window. */
function reconcileAfterEngines(steps: StepDraft[], targets: number[], budget: number): void {
  const window = { min: Math.round(budget * 0.9), max: Math.round(budget * 1.1) };
  let guard = 0;
  while (guard < 200) {
    const total = steps.reduce((sum, step) => sum + step.seconds, 0);
    if (total >= window.min && total <= window.max) return;
    const shrinking = total > window.max;
    // Pin the step whose engine changed its seconds the most.
    const index = steps.reduce((best, step, i) => {
      const error = Math.abs(step.seconds - targets[i]);
      const bestError = Math.abs(steps[best].seconds - targets[best]);
      return error > bestError ? i : best;
    }, 0);
    const next = steps[index].seconds - ROUND_TO * (shrinking ? 1 : -1);
    const allowed = next >= MIN_STEP_SECONDS && next <= MAX_STEP_SECONDS;
    if (!allowed) {
      const alternate = steps.findIndex((step, i) => {
        if (i === index) return false;
        const candidate = step.seconds - ROUND_TO * (shrinking ? 1 : -1);
        return candidate >= MIN_STEP_SECONDS && candidate <= MAX_STEP_SECONDS;
      });
      if (alternate === -1) return;
      steps[alternate].seconds = steps[alternate].seconds - ROUND_TO * (shrinking ? 1 : -1);
    } else {
      steps[index].seconds = next;
    }
    guard += 1;
  }
}

/**
 * Steps the reader's time actually allows.
 *
 * The arc's template length is not a ceiling — `expandArc` grows an arc to the
 * step count that was asked for, so a 9-step library sitting built from a
 * 5-slot template still gets its nine steps. Only the mode, the reader's time
 * and the 24-step cap bound the count.
 */
export function sizeSteps(
  _roles: SlotRole[],
  arcMin: number,
  budgetSeconds: number,
  mode: SessionInput["mode"],
  override?: number | null,
): number {
  const cap = MODE_CAP[mode ?? "sequence"];
  const byTime = Math.max(1, Math.floor(budgetSeconds / 45));
  const wanted =
    override && override > 0
      ? Math.min(override, cap.max)
      : clamp(Math.round(budgetSeconds / (mode === "open" ? 300 : 240)), cap.min, cap.max);
  const steps = Math.min(wanted, Math.max(cap.min, byTime));
  return Math.max(Math.min(arcMin, cap.min), steps);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function pickSeed(input: SessionInput): string {
  if (input.seed && input.seed.trim()) return input.seed.trim();
  const date = new Date().toISOString().slice(0, 10);
  return [date, input.gate ?? "any", String(input.minutes ?? ""), input.mode ?? "sequence", input.intent ?? ""].join("|");
}

/**
 * Compose a whole sitting. Never throws: a reader must always get a sitting
 * they can actually do, or a clear reason there is none.
 */
export function composeSessionDraft(input: SessionInput): SessionDraft {
  const budgetSeconds = Math.max(
    MIN_BUDGET_SECONDS,
    Math.round(input.budgetSeconds ?? (input.minutes ? input.minutes * 60 : 300)),
  );
  const safety = input.safety ?? "clear";
  const groundingOnly = safety === "hold" || safety === "refer" || safety === "rest_only";

  const arc = groundingOnly
    ? (getArc("crisis_ground") ?? arcForInput(input))
    : arcForInput(input);

  const requestedMode = input.mode ?? "sequence";
  // One practice cannot honestly carry half an hour. When the reader asks for
  // both, the longer promise wins and the sitting says so.
  const modeOverridden = requestedMode === "single" && budgetSeconds > MAX_STEP_SECONDS * 0.9;
  const mode = modeOverridden ? "sequence" : requestedMode;
  const { slots, engines } = expandArc(arc, sizeSteps(arc.slots, arc.minSteps, budgetSeconds, mode, input.steps));
  const active = slots.length;

  const seconds = distributeSeconds(arc.groundingOnly ? slots : slots, budgetSeconds);
  reconcile(seconds, slots, budgetSeconds);

  const objective = [arc.objective, input.intent?.trim() ? `Today: ${input.intent.trim().toLowerCase()}.` : ""]
    .filter(Boolean)
    .join(" ");
  const energy = String(input.energy ?? "medium").toLowerCase();
  const baseIntensity = groundingOnly ? 2 : energy === "low" ? 2 : energy === "high" ? 4 : 3;
  // A low V-Level band never gets a demanding arc; early readers start gentle.
  const vLevel = input.userData?.vLevel;
  const intensity =
    typeof vLevel === "number" && vLevel < 3 ? Math.min(baseIntensity, 2) : baseIntensity;

  const allowed = groundingOnly
    ? new Set<StepEngineId>(["mapping", "body", "practice"])
    : new Set<StepEngineId>(STEP_ENGINES.map((engine) => engine.id));

  // Widget-level safety, enforced at pick time: the arc's own exclusions, plus
  // breath retention on every grounding sitting (the practice engine remains
  // allowed for grounding, but its retention widgets do not).
  const excludeWidgetEngines = Array.from(
    new Set([...(arc.excludeWidgetEngines ?? []), ...(groundingOnly ? ["breath_hold"] : [])]),
  );

  const steps: StepDraft[] = [];
  const usedWidgets: string[] = [];
  const usedEngines: StepEngineId[] = [];

  for (let index = 0; index < active; index += 1) {
    const role = slots[index];
    // A single practice should be the practice the arc hinges on, not whatever
    // happened to be first.
    const effectiveRole: SlotRole =
      active === 1
        ? role === "arrive"
          ? "practice"
          : role
        : role;

    const preferred = engines[index];
    const candidates = enginesFor(effectiveRole).filter((engine) => allowed.has(engine.id));
    const viable = candidates.filter((engine) => engine.id !== steps[index - 1]?.engine);
    // Blog knowledge: when the framework is silent, prefer the engines the
    // matched concepts point at (works for every role and every engine).
    const knowledgePick = !preferred && input.knowledge?.engines?.length
      ? (input.knowledge.engines
          .map((id) => viable.find((candidate) => candidate.id === id))
          .find(Boolean) ?? undefined)
      : undefined;
    const engine =
      (preferred && viable.find((candidate) => candidate.id === preferred)) ||
      knowledgePick ||
      viable[0] ||
      candidates[0] ||
      STEP_ENGINES.find((candidate) => candidate.supports(effectiveRole))!;

    usedEngines.push(engine.id);
    const ctx: SlotContext = {
      index,
      total: active,
      role: effectiveRole,
      seconds: seconds[index],
      objective,
      universe: arc.id,
      intensity,
      gate: input.gate ?? null,
      energy: input.energy ?? null,
      groundingOnly,
      excludeWidgetEngines,
      avoid: [...usedWidgets],
      seed: `${pickSeed(input)}|${index}`,
      preferredEngines: input.knowledge?.engines,
      preferredFamilies: input.knowledge?.families,
      knowledgeNote: input.knowledge?.note ?? null,
      knowledgeCitations: input.knowledge?.citations ?? null,
      personalization: input.personalization ?? null,
      userData: input.userData ?? null,
      priorityMirrors: input.priorityMirrors ?? null,
    };
    const draft = engine.generate(ctx);
    draft.keystone = active > 1 && (index === Math.floor(active / 2) || index === active - 1);
    steps.push(draft);
    usedWidgets.push(draft.widgetId);
  }

  // Engine variety is a structural rule: a six-step sitting that never changes
  // how it works is one step repeated.
  if (active >= 4 && new Set(usedEngines).size < 2) {
    const middle = steps[Math.floor(active / 2)];
    const swap = STEP_ENGINES.find(
      (engine) => engine.supports(middle.role) && engine.id !== usedEngines[0],
    );
    if (swap) {
      const ctx: SlotContext = {
        index: steps.indexOf(middle),
        total: active,
        role: middle.role,
        seconds: middle.seconds,
        objective,
        universe: arc.id,
        intensity,
        gate: input.gate ?? null,
        energy: input.energy ?? null,
        groundingOnly,
        excludeWidgetEngines,
        avoid: usedWidgets.filter((id) => id !== middle.widgetId),
        seed: `${pickSeed(input)}|swapped`,
        preferredEngines: input.knowledge?.engines,
        preferredFamilies: input.knowledge?.families,
        knowledgeNote: input.knowledge?.note ?? null,
        knowledgeCitations: input.knowledge?.citations ?? null,
        personalization: input.personalization ?? null,
        userData: input.userData ?? null,
        priorityMirrors: input.priorityMirrors ?? null,
      };
      steps[steps.indexOf(middle)] = swap.generate(ctx);
    }
  }

  reconcileAfterEngines(steps, seconds, budgetSeconds);

  const totalSeconds = steps.reduce((sum, step) => sum + step.seconds, 0);
  const seed = pickSeed(input);
  const id = `draft-${hashSeed(seed).toString(16).padStart(8, "0")}`;

  return {
    id,
    title: arc.label,
    objective,
    intro: [
      `${steps.length === 1 ? "One practice" : `${steps.length} steps`}, about ${Math.max(
        1,
        Math.round(totalSeconds / 60),
      )} minutes.`,
      arc.objective,
      groundingOnly ? "Staying with grounding only." : "",
    ]
      .filter(Boolean)
      .join(" "),
    universe: arc.id === "_default" ? null : arc.id,
    framework: arc.id === "crisis_ground" ? "crisis_ground" : (input.framework ?? null),
    groundingOnly,
    mode,
    modeOverridden: modeOverridden || undefined,
    safety: arc.safety,
    steps,
    totalSeconds,
  };
}

/** Engine + slot report, for the tuning panel and for debugging a sitting. */
export function describeDraft(draft: SessionDraft): string[] {
  return draft.steps.map(
    (step, index) =>
      `${String(index + 1).padStart(2, "0")} ${step.role.padEnd(9)} ${step.engine.padEnd(11)} ${step.widgetId.padEnd(28)} ${step.seconds}s`,
  );
}
/**
 * Session library contract — the eight layers every step must carry.
 *
 * A step without an objective, an output and a next transition is a text
 * screen, not an experience. Validation refuses those.
 */

export type StepType =
  | "arrival"
  | "settling"
  | "observation"
  | "inquiry"
  | "interaction"
  | "investigation"
  | "integration"
  | "silence"
  | "practice"
  | "reflection";

export interface StepContract {
  id: string;
  sessionId: string;
  order: number;
  type: StepType;
  engine: string;
  widgetId: string;
  objective: string;
  seconds: number;
  entry: string;
  interaction: string;
  aiRole: string;
  output: string;
  next: string | null;
  safety?: string;
  /** The eight layers, all required. */
  layers: {
    opening: string;
    context: string;
    instruction: string;
    interaction: string;
    adaptation: string;
    observation: string;
    transition: string;
    integration: string;
  };
}

export interface LibrarySessionContract {
  id: string;
  universe: string;
  title: string;
  methodology: string;
  objective: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  minutes: number;
  steps: StepContract[];
  safety?: string;
}

export type ContractIssue = { code: string; message: string; stepId?: string };

const ID_PATTERN = /^[A-Z]{3}-\d{3}$/;
const STEP_ID_PATTERN = /^[A-Z]{3}-\d{3}-\d{2}$/;

export function validateLibrarySession(session: LibrarySessionContract): ContractIssue[] {
  const issues: ContractIssue[] = [];
  if (!ID_PATTERN.test(session.id)) issues.push({ code: "bad_id", message: `Session id "${session.id}" must look like OBS-001.` });
  if (!session.steps.length) issues.push({ code: "no_steps", message: "A session needs at least one step." });
  if (session.steps.length > 24) issues.push({ code: "too_many_steps", message: "A session holds at most 24 steps." });
  if (session.minutes < 1) issues.push({ code: "bad_duration", message: "A session needs a positive duration." });

  const seenTitles = new Set<string>();
  session.steps.forEach((step, index) => {
    if (!STEP_ID_PATTERN.test(step.id)) issues.push({ code: "bad_step_id", message: `Step id "${step.id}" must look like OBS-001-01.`, stepId: step.id });
    if (step.order !== index + 1) issues.push({ code: "bad_order", message: `Step ${step.id} order must be ${index + 1}.`, stepId: step.id });
    if (!step.objective?.trim()) issues.push({ code: "no_objective", message: `Step ${step.id} has no objective.`, stepId: step.id });
    if (!step.output?.trim()) issues.push({ code: "no_output", message: `Step ${step.id} captures nothing.`, stepId: step.id });
    if (!step.engine?.trim()) issues.push({ code: "no_engine", message: `Step ${step.id} has no engine.`, stepId: step.id });
    if (!step.widgetId?.trim()) issues.push({ code: "no_widget", message: `Step ${step.id} has no widget.`, stepId: step.id });
    if (step.seconds < 15 || step.seconds > 1800) issues.push({ code: "bad_seconds", message: `Step ${step.id} runs outside 15s–30m.`, stepId: step.id });
    const layers = step.layers;
    for (const key of ["opening", "context", "instruction", "interaction", "adaptation", "observation", "transition", "integration"] as const) {
      if (!layers[key]?.trim()) issues.push({ code: `missing_${key}`, message: `Step ${step.id} is missing its ${key} layer.`, stepId: step.id });
    }
    if (index < session.steps.length - 1 && step.next !== session.steps[index + 1].id) {
      issues.push({ code: "bad_next", message: `Step ${step.id} must point to ${session.steps[index + 1].id}.`, stepId: step.id });
    }
    if (index === session.steps.length - 1 && step.next !== null) {
      issues.push({ code: "bad_last_next", message: `Last step ${step.id} must end with next=null.`, stepId: step.id });
    }
    const title = `${step.type}:${step.objective.toLowerCase()}`;
    if (seenTitles.has(title)) issues.push({ code: "duplicate_step", message: `Step ${step.id} repeats an earlier step.`, stepId: step.id });
    seenTitles.add(title);
  });

  for (let index = 1; index < session.steps.length; index += 1) {
    if (session.steps[index].type === session.steps[index - 1].type && session.steps[index].type !== "practice") {
      issues.push({ code: "consecutive_same_type", message: `Steps ${session.steps[index - 1].id} and ${session.steps[index].id} repeat the same type.`, stepId: session.steps[index].id });
    }
  }

  const engines = new Set(session.steps.map((step) => step.engine));
  if (session.steps.length >= 4 && engines.size < 2) {
    issues.push({ code: "no_engine_variety", message: "At least two engines are required for a multi-step session." });
  }

  return issues;
}

/** Build the eight layers from a compact definition, with honest defaults. */
export function buildStep(input: {
  sessionId: string;
  order: number;
  type: StepType;
  engine: string;
  widgetId: string;
  objective: string;
  seconds: number;
  next: string | null;
  interaction: string;
  safety?: string;
}): StepContract {
  const id = `${input.sessionId}-${String(input.order).padStart(2, "0")}`;
  return {
    id,
    sessionId: input.sessionId,
    order: input.order,
    type: input.type,
    engine: input.engine,
    widgetId: input.widgetId,
    objective: input.objective,
    seconds: input.seconds,
    entry: input.order === 1 ? "session_open" : "previous_complete",
    interaction: input.interaction,
    aiRole: "one contextual follow-up, never advice",
    output: `${input.widgetId}_result`,
    next: input.next,
    safety: input.safety,
    layers: {
      opening: "The step opens quietly, without selling itself.",
      context: `Why now: ${input.objective}`,
      instruction: input.interaction,
      interaction: input.interaction,
      adaptation: "Adapt pace and depth to what the reader reports.",
      observation: `Capture ${input.widgetId}_result and a short summary.`,
      transition: input.next ? `Continue to ${input.next}.` : "Seal the sitting.",
      integration: "Carry one line into the next ordinary moment.",
    },
  };
}
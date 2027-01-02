import { supabase } from "@/lib/supabase";
import type { ComposedSession, StepResult } from "../types";

export type ExperienceStatus = "composed" | "active" | "completed" | "left";

export interface SaveExperienceInput {
  /** Existing session id when resuming; a new uuid is created otherwise. */
  id?: string;
  userId: string;
  session: Pick<ComposedSession, "frameworkId" | "title" | "steps" | "reasons" | "composerVersion">;
  results: StepResult[];
  status: ExperienceStatus;
  moodBefore?: string | null;
  moodAfter?: string | null;
  minutesAvailable?: number | null;
  completedAt?: string | null;
}

export interface SaveExperienceResult {
  ok: boolean;
  id: string;
}

export interface ExperienceSessionRow {
  id: string;
  user_id: string;
  framework_id: string;
  title: string;
  steps: unknown[];
  reasons: string[];
  composer_version: string;
  status: ExperienceStatus;
  mood_before: string | null;
  mood_after: string | null;
  minutes_available: number | null;
  completed_at: string | null;
}

export interface ExperienceStepRow {
  session_id: string;
  step_index: number;
  kind: string;
  widget_id: string;
  outcome: "completed" | "skipped";
  active_seconds: number;
}

export function newExperienceId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function buildSessionRow(input: SaveExperienceInput, id: string): ExperienceSessionRow {
  return {
    id,
    user_id: input.userId,
    framework_id: input.session.frameworkId,
    title: input.session.title,
    steps: input.session.steps,
    reasons: input.session.reasons,
    composer_version: input.session.composerVersion,
    status: input.status,
    mood_before: input.moodBefore ?? null,
    mood_after: input.moodAfter ?? null,
    minutes_available: input.minutesAvailable ?? null,
    completed_at: input.completedAt ?? null,
  };
}

export function buildStepRows(
  input: SaveExperienceInput,
  sessionId = input.id ?? "",
): ExperienceStepRow[] {
  const seen = new Map<number, StepResult>();
  for (const result of input.results) {
    if (!Number.isInteger(result.index)) continue;
    seen.set(result.index, result);
  }
  const rows: ExperienceStepRow[] = [];
  for (const [index, result] of seen) {
    const step = input.session.steps[index];
    if (!step) continue;
    rows.push({
      session_id: sessionId,
      step_index: index,
      kind: step.kind,
      widget_id: step.widgetId,
      outcome: result.outcome,
      active_seconds: Math.max(0, Math.round(result.activeSeconds)),
    });
  }
  return rows.sort((a, b) => a.step_index - b.step_index);
}

/**
 * Idempotent save. Writes the session and the per-step results; the unique
 * (session_id, step_index) key makes repeating a write safe. Never throws —
 * returns { ok: false } so the caller can queue it instead of blocking.
 */
export async function saveExperience(input: SaveExperienceInput): Promise<SaveExperienceResult> {
  const id = input.id ?? newExperienceId();
  const sessionRow = buildSessionRow(input, id);
  const stepRows = buildStepRows(input, id);

  try {
    const { error: sessionError } = await supabase
      .from("experience_sessions")
      .upsert(sessionRow, { onConflict: "id" });
    if (sessionError) return { ok: false, id };

    if (stepRows.length > 0) {
      const { error: resultError } = await supabase
        .from("experience_step_results")
        .upsert(stepRows, { onConflict: "session_id,step_index" });
      if (resultError) return { ok: false, id };
    }
    return { ok: true, id };
  } catch {
    return { ok: false, id };
  }
}

import type { WitnessMechanicId } from "../types";

export interface ObservationTaskDef {
  id: string;
  mechanic: WitnessMechanicId;
  prompt: string;
  hint?: string;
  targetCount?: number;
  timeLimitSeconds?: number;
  config?: Record<string, unknown>;
}

export interface ObservationTaskState {
  id: string;
  mechanic: WitnessMechanicId;
  targetCount: number;
  hits: number;
  misses: number;
  startedAt: number;
  completedAt: number | null;
  timeLimitSeconds: number | null;
}

export type FeedbackVerdict = "hit" | "miss" | "complete" | "expired";

export interface TaskFeedback {
  verdict: FeedbackVerdict;
  accuracy: number;
  progress: number;
  message: string;
}

export function createTaskState(def: ObservationTaskDef, t: number): ObservationTaskState {
  return {
    id: def.id,
    mechanic: def.mechanic,
    targetCount: Math.max(1, def.targetCount ?? 1),
    hits: 0,
    misses: 0,
    startedAt: t,
    completedAt: null,
    timeLimitSeconds: def.timeLimitSeconds ?? null,
  };
}

export function taskAccuracy(state: ObservationTaskState): number {
  const total = state.hits + state.misses;
  if (total === 0) return 0;
  return Math.max(0, Math.min(100, Math.round((state.hits / total) * 1000) / 10));
}

export function taskProgress(state: ObservationTaskState): number {
  return Math.max(0, Math.min(1, state.hits / state.targetCount));
}

export function isTaskComplete(state: ObservationTaskState): boolean {
  return state.completedAt !== null;
}

export function isTaskExpired(state: ObservationTaskState, t: number): boolean {
  if (state.timeLimitSeconds === null) return false;
  return t - state.startedAt >= state.timeLimitSeconds;
}

export function recordHit(state: ObservationTaskState, t: number): { state: ObservationTaskState; feedback: TaskFeedback } {
  if (isTaskComplete(state)) {
    return { state, feedback: { verdict: "complete", accuracy: taskAccuracy(state), progress: 1, message: "Done." } };
  }
  const next: ObservationTaskState = { ...state, hits: state.hits + 1 };
  const complete = next.hits >= next.targetCount;
  if (complete) next.completedAt = t;
  const accuracy = taskAccuracy(next);
  const progress = taskProgress(next);
  return {
    state: next,
    feedback: {
      verdict: complete ? "complete" : "hit",
      accuracy,
      progress,
      message: complete ? "That is the whole of it." : "Seen.",
    },
  };
}

export function recordMiss(state: ObservationTaskState, t: number, reason = "miss"): { state: ObservationTaskState; feedback: TaskFeedback } {
  if (isTaskComplete(state)) {
    return { state, feedback: { verdict: "complete", accuracy: taskAccuracy(state), progress: 1, message: "Done." } };
  }
  const next: ObservationTaskState = { ...state, misses: state.misses + 1 };
  return {
    state: next,
    feedback: {
      verdict: "miss",
      accuracy: taskAccuracy(next),
      progress: taskProgress(next),
      message: reason === "miss" ? "Not that one." : reason,
    },
  };
}

export function expireTask(state: ObservationTaskState, t: number): { state: ObservationTaskState; feedback: TaskFeedback } {
  if (isTaskComplete(state)) {
    return { state, feedback: { verdict: "complete", accuracy: taskAccuracy(state), progress: 1, message: "Done." } };
  }
  const next: ObservationTaskState = { ...state, completedAt: t };
  return {
    state: next,
    feedback: {
      verdict: "expired",
      accuracy: taskAccuracy(next),
      progress: taskProgress(next),
      message: "The moment passed. That is allowed.",
    },
  };
}

export interface HintStep {
  text: string;
  afterSeconds?: number;
  afterMisses?: number;
}

export interface HintPlan {
  steps: HintStep[];
}

export interface HintState {
  used: number;
  lastAt: number | null;
}

export function createHintState(): HintState {
  return { used: 0, lastAt: null };
}

export function hintsRemaining(plan: HintPlan, state: HintState): number {
  return Math.max(0, plan.steps.length - state.used);
}

export function useHint(
  plan: HintPlan,
  state: HintState,
  t: number,
): { state: HintState; hint: string | null } {
  if (state.used >= plan.steps.length) return { state, hint: null };
  const step = plan.steps[state.used];
  return {
    state: { used: state.used + 1, lastAt: t },
    hint: step.text,
  };
}

export function dueHint(
  plan: HintPlan,
  state: HintState,
  opts: { elapsed: number; misses: number },
): HintStep | null {
  if (state.used >= plan.steps.length) return null;
  const next = plan.steps[state.used];
  const byTime = next.afterSeconds !== undefined && opts.elapsed >= next.afterSeconds;
  const byMisses = next.afterMisses !== undefined && opts.misses >= next.afterMisses;
  if (byTime || byMisses) return next;
  return null;
}

export function applyDueHint(
  plan: HintPlan,
  state: HintState,
  opts: { elapsed: number; misses: number; t: number },
): { state: HintState; hint: string | null } {
  const step = dueHint(plan, state, opts);
  if (!step) return { state, hint: null };
  return {
    state: { used: state.used + 1, lastAt: opts.t },
    hint: step.text,
  };
}

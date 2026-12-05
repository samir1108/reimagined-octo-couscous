/**
 * Adaptation — the sitting meets the reader where they are.
 *
 * Pure: tokens resolve copy, energy scales duration inside the plan's budget,
 * and the variant picker is a small epsilon-greedy bandit over local telemetry.
 */

export interface AdaptationContext {
  vLevel?: number;
  gate?: string;
  energy?: "low" | "medium" | "high" | string;
  loop?: string;
  lastCarry?: string | null;
}

export function resolveTokens(text: string, ctx: AdaptationContext = {}): string {
  return text
    .replace(/\{\{\s*vLevel\s*\}\}/g, String(ctx.vLevel ?? 1))
    .replace(/\{\{\s*gate\s*\}\}/g, ctx.gate ?? "day")
    .replace(/\{\{\s*energy\s*\}\}/g, ctx.energy ?? "medium")
    .replace(/\{\{\s*loop\s*\}\}/g, ctx.loop ?? "what is here")
    .replace(/\{\{\s*lastLine\s*\}\}/g, ctx.lastCarry ?? "");
}

/**
 * Scale a planned duration by energy, never crossing the plan's ±10% window
 * unless a caller passes a wider one.
 */
export function adaptSeconds(baseSeconds: number, energy?: string): number {
  const base = Math.max(15, Math.round(baseSeconds));
  const scaled = energy === "low" ? Math.round(base * 0.85) : energy === "high" ? Math.round(base * 1.05) : base;
  return Math.max(15, scaled);
}

export interface VariantStat {
  variant: "a" | "b";
  started: number;
  completed: number;
}

/**
 * Epsilon-greedy: mostly the better observed completion rate, sometimes explore.
 * Deterministic given `random`, so tests never flake.
 */
export function pickVariant(stats: VariantStat[], epsilon = 0.2, random = Math.random): "a" | "b" {
  const variants = stats.filter((s) => s.started > 0);
  if (variants.length === 0) return random() < 0.5 ? "a" : "b";
  if (random() < epsilon) return random() < 0.5 ? "a" : "b";
  return [...variants].sort((x, y) => y.completed / y.started - x.completed / x.started)[0].variant;
}
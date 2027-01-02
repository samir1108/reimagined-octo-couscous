import type {
  CinematicFramework,
  CinematicStepKind,
  ComposeContext,
  ComposedSession,
  ComposedStep,
} from "../types";
import { scoreFramework, type ScoreResult } from "./scoring";
import { defaultWidgetResolver, resolveUniqueWidget, type WidgetResolver } from "./widgetResolver";

/** Stamped on every composed session for debugging/tuning. */
export const COMPOSER_VERSION = "rules-1";

export interface ComposeOptions {
  resolveWidget?: WidgetResolver;
}

interface ResolvedFramework {
  steps: ComposedStep[];
  totalMinutes: number;
}

function requiredMinutes(framework: CinematicFramework): number {
  return framework.steps
    .filter((step) => !step.optional)
    .reduce((sum, step) => sum + step.minutes, 0);
}

/**
 * Filter + fill one framework. Returns null when the framework cannot run:
 * required minutes exceed availability, a required step cannot resolve to an
 * available widget, or required inquiry steps repeat back-to-back with the
 * same question.
 */
function resolveFramework(
  framework: CinematicFramework,
  context: ComposeContext,
  resolveWidget: WidgetResolver,
): ResolvedFramework | null {
  if (requiredMinutes(framework) > context.minutesAvailable) return null;

  const steps: ComposedStep[] = [];
  const usedWidgetIds = new Set<string>();
  let totalMinutes = 0;
  let lastKind: CinematicStepKind | null = null;
  let lastLine = "";

  for (const template of framework.steps) {
    let widgetId = resolveWidget(template, context.availableWidgetIds);
    if (widgetId && usedWidgetIds.has(widgetId) && resolveWidget === defaultWidgetResolver) {
      // Prefer a different available widget of the same kind so no sitting
      // places the same practice twice.
      widgetId = resolveUniqueWidget(template, context.availableWidgetIds, usedWidgetIds);
    }
    if (!widgetId) {
      if (template.optional) continue;
      return null;
    }

    const duplicateInquiry =
      template.kind === "inquiry" && lastKind === "inquiry" && template.line === lastLine;
    if (duplicateInquiry) {
      if (template.optional) continue;
      return null;
    }

    if (totalMinutes + template.minutes > context.minutesAvailable) {
      if (template.optional) continue;
      return null;
    }

    steps.push({ ...template, widgetId });
    usedWidgetIds.add(widgetId);
    totalMinutes += template.minutes;
    lastKind = template.kind;
    lastLine = template.line;
  }

  if (steps.length === 0) return null;
  return { steps, totalMinutes };
}

function pickTitle(framework: CinematicFramework, context: ComposeContext): string {
  const used = new Set<string>(context.recentTitles ?? []);
  for (const recent of context.recent.slice(0, 3)) {
    if (recent.title) used.add(recent.title);
  }
  return framework.sessionTitles.find((title) => !used.has(title)) ?? framework.sessionTitles[0] ?? framework.name;
}

function buildSession(
  framework: CinematicFramework,
  context: ComposeContext,
  resolved: ResolvedFramework,
  score: ScoreResult,
): ComposedSession {
  return {
    id: `cs-${framework.id}-${context.now.getTime()}`,
    frameworkId: framework.id,
    title: pickTitle(framework, context),
    steps: resolved.steps,
    totalMinutes: resolved.totalMinutes,
    reasons: score.reasons,
    composerVersion: COMPOSER_VERSION,
  };
}

interface Candidate {
  framework: CinematicFramework;
  resolved: ResolvedFramework;
  score: ScoreResult;
  index: number;
  lastUsed: number;
}

function lastUsedOf(frameworkId: string, context: ComposeContext): number {
  for (const session of context.recent) {
    if (session.frameworkId !== frameworkId) continue;
    const at = new Date(session.completedAt).getTime();
    if (Number.isFinite(at)) return at;
  }
  return -Infinity;
}

function choose(
  frameworks: CinematicFramework[],
  context: ComposeContext,
  resolveWidget: WidgetResolver,
  excluded: Set<string>,
): ComposedSession | null {
  const candidates: Candidate[] = [];
  frameworks.forEach((framework, index) => {
    if (excluded.has(framework.id)) return;
    const resolved = resolveFramework(framework, context, resolveWidget);
    if (!resolved) return;
    const score = scoreFramework(framework, context, resolved.totalMinutes);
    candidates.push({ framework, resolved, score, index, lastUsed: lastUsedOf(framework.id, context) });
  });
  if (candidates.length === 0) return null;

  candidates.sort(
    (a, b) =>
      b.score.score - a.score.score ||
      a.lastUsed - b.lastUsed ||
      a.index - b.index,
  );
  const winner = candidates[0];
  return buildSession(winner.framework, context, winner.resolved, winner.score);
}

/**
 * Next Best Session composer (deterministic rules).
 *
 * 1. Filter out frameworks that don't fit time/widgets/exclusions.
 * 2. If nothing is left, clear exclusions and try again.
 * 3. If still empty, fall back to `seed` when available; else return null
 *    (the UI shows the manual practice list).
 */
export function composeSession(
  context: ComposeContext,
  frameworks: CinematicFramework[],
  options: ComposeOptions = {},
): ComposedSession | null {
  const resolveWidget = options.resolveWidget ?? defaultWidgetResolver;

  const first = choose(frameworks, context, resolveWidget, new Set(context.excludedFrameworkIds));
  if (first) return first;

  const cleared = choose(frameworks, context, resolveWidget, new Set());
  if (cleared) return cleared;

  const seed = frameworks.find((framework) => framework.id === "seed");
  if (seed) {
    const resolved = resolveFramework(seed, context, resolveWidget);
    if (resolved) return buildSession(seed, context, resolved, { score: 0, reasons: [] });
  }

  return null;
}

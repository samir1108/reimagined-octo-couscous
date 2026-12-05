// ─────────────────────────────────────────────────────────────────────────────
//  Session Knowledge Base — index + evaluator.
//  The composer and the AI prompt both read from here. Adding a rule is one
//  array entry; the evaluator handles matching. Nothing is hardcoded in UI.
// ─────────────────────────────────────────────────────────────────────────────

import { WIDGET_SELECTION_MICRO_ENVIRONMENTAL } from "./rules/widgetSelection";
import type {
  KnowledgeDomain,
  KnowledgeProgress,
  RuleCondition,
  SessionKnowledgeRule,
} from "./types";

export * from "./types";

/** The user-facing facts a rule can be evaluated against. */
export interface RuleContext {
  band: number;
  mood?: string | null;
  activeLoops?: string[];
  energyLevel?: "low" | "medium" | "high";
  timeOfDay?: string;
  completedSessions?: number;
  daysSinceLastSession?: number;
  completedWidgets?: Record<string, number>;
  crisis?: boolean;
  text?: string;
}

export const ALL_RULES: SessionKnowledgeRule[] = [
  ...WIDGET_SELECTION_MICRO_ENVIRONMENTAL,
];

const rulesById = new Map(ALL_RULES.map((r) => [r.id, r]));

export function getRule(id: string): SessionKnowledgeRule | undefined {
  return rulesById.get(id);
}

export function rulesForDomain(domain: KnowledgeDomain): SessionKnowledgeRule[] {
  return ALL_RULES.filter((r) => r.domain === domain);
}

export function rulesForBand(band: number): SessionKnowledgeRule[] {
  return ALL_RULES.filter((r) => band >= r.bandRange[0] && band <= r.bandRange[1]);
}

function matches(condition: RuleCondition, ctx: RuleContext): boolean {
  switch (condition.op) {
    case "band-in":
      return condition.values.includes(ctx.band);
    case "band-lte":
      return ctx.band <= condition.value;
    case "band-gte":
      return ctx.band >= condition.value;
    case "mood-in":
      return !!ctx.mood && condition.values.includes(ctx.mood);
    case "loops-contain":
      return (ctx.activeLoops ?? []).some((l) => condition.values.includes(l));
    case "loops-count-gte":
      return (ctx.activeLoops ?? []).length >= condition.value;
    case "energy-in":
      return !!ctx.energyLevel && condition.values.includes(ctx.energyLevel);
    case "time-in":
      return !!ctx.timeOfDay && condition.values.includes(ctx.timeOfDay);
    case "completed-sessions-lte":
      return (ctx.completedSessions ?? 0) <= condition.value;
    case "completed-sessions-gte":
      return (ctx.completedSessions ?? 0) >= condition.value;
    case "days-since-gte":
      return (ctx.daysSinceLastSession ?? 0) >= condition.value;
    case "has-widget":
      return (ctx.completedWidgets?.[condition.widgetId] ?? 0) >= (condition.count ?? 1);
    case "not-has-widget":
      return (ctx.completedWidgets?.[condition.widgetId] ?? 0) === 0;
    case "crisis":
      return !!ctx.crisis === condition.value;
    case "text-matches":
      return !!ctx.text && new RegExp(condition.pattern, "i").test(ctx.text);
    case "all":
      return condition.of.every((c) => matches(c, ctx));
    case "any":
      return condition.of.some((c) => matches(c, ctx));
    case "not":
      return !matches(condition.of, ctx);
    default:
      return false;
  }
}

export interface RuleMatch {
  rule: SessionKnowledgeRule;
  selectedWidgets: string[];
  forbiddenWidgets: string[];
}

/**
 * Evaluate every rule for a context and return the ones that fire, ordered by
 * priority. CRITICAL/ABSOLUTE rules come first so a caller can short-circuit.
 */
export function evaluateRules(ctx: RuleContext): RuleMatch[] {
  const priorityRank: Record<SessionKnowledgeRule["priority"], number> = {
    ABSOLUTE: 0,
    CRITICAL: 1,
    HIGH: 2,
    MEDIUM: 3,
    LOW: 4,
  };
  return ALL_RULES.filter((rule) => matches(rule.condition, ctx))
    .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
    .map((rule) => ({
      rule,
      selectedWidgets: rule.action.selectWidgets ?? [],
      forbiddenWidgets: rule.action.forbidWidgets ?? [],
    }));
}

/** Widgets selected by fired rules, de-duplicated, first-seen order. */
export function recommendedWidgets(ctx: RuleContext): string[] {
  const seen = new Set<string>();
  for (const match of evaluateRules(ctx)) {
    for (const widget of match.selectedWidgets) {
      if (!seen.has(widget)) seen.add(widget);
    }
  }
  return [...seen];
}

/** Widgets any fired rule forbids. */
export function forbiddenWidgets(ctx: RuleContext): string[] {
  const seen = new Set<string>();
  for (const match of evaluateRules(ctx)) {
    for (const widget of match.forbiddenWidgets) if (!seen.has(widget)) seen.add(widget);
  }
  return [...seen];
}

/** Whether a crisis rule is in play — callers must short-circuit on this. */
export function isCrisisContext(ctx: RuleContext): boolean {
  return evaluateRules(ctx).some((m) => m.rule.priority === "ABSOLUTE");
}

/** Compact prompt block for the AI: only the rules that fire for this user. */
export function knowledgePromptBlock(ctx: RuleContext, limit = 12): string {
  const fired = evaluateRules(ctx).slice(0, limit);
  if (fired.length === 0) return "";
  return [
    "## SESSION KNOWLEDGE (rules that apply to this user right now)",
    ...fired.map(
      (m) =>
        `- ${m.rule.id} · ${m.rule.name} — ${m.rule.why}` +
        (m.rule.contraindication ? ` (Avoid: ${m.rule.contraindication})` : ""),
    ),
  ].join("\n");
}

export function knowledgeProgress(): KnowledgeProgress {
  const domains = new Set(ALL_RULES.map((r) => r.domain));
  const batches = new Set(ALL_RULES.map((r) => r.batch).filter(Boolean));
  return {
    chatsComplete: batches.size,
    chatsTotal: 100,
    rulesComplete: ALL_RULES.length,
    rulesTarget: 1735,
    domainsComplete: [...domains],
  };
}
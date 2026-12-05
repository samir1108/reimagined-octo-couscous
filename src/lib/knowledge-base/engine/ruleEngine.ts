/**
 * RULE ENGINE
 * ────────────────────────────────────────────────
 * Core evaluation engine for the knowledge base.
 * Evaluates conditions against user context, scores matches, executes actions.
 */

import type {
  UserContext,
  Rule,
  RuleCondition,
  Condition,
  ConditionGroup,
  ComparisonOp,
  RuleMatch,
  RuleEvaluationResult,
  RuleAction,
  SessionAction,
  WidgetSelectionAction,
  RuleDomain,
  RulePriority,
  WidgetConfig,
  AudioConfig,
} from "../types";

const PRIORITY_WEIGHTS: Record<RulePriority, number> = {
  ABSOLUTE: 10000,
  CRITICAL: 1000,
  HIGH: 100,
  MEDIUM: 10,
  LOW: 1,
};

// ─────────────────────────────────────────────────────────────────────
// CONDITION EVALUATION
// ─────────────────────────────────────────────────────────────────────

function getFieldValue(context: UserContext, field: string): unknown {
  const parts = field.split(".");
  let value: unknown = context;
  for (const part of parts) {
    if (value === null || value === undefined) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

function compareValues(
  actual: unknown,
  expected: unknown,
  op: ComparisonOp
): boolean {
  if (actual === undefined || actual === null) {
    return op === "neq" || op === "not_contains" || op === "nin";
  }

  const actualArr = Array.isArray(actual) ? actual : [actual];
  const expectedArr = Array.isArray(expected) ? expected : [expected];

  switch (op) {
    case "eq":
      return actualArr.some((a) => expectedArr.some((e) => a === e));
    case "neq":
      return !actualArr.some((a) => expectedArr.some((e) => a === e));
    case "gt":
      return typeof actual === "number" && typeof expected === "number" && actual > expected;
    case "gte":
      return typeof actual === "number" && typeof expected === "number" && actual >= expected;
    case "lt":
      return typeof actual === "number" && typeof expected === "number" && actual < expected;
    case "lte":
      return typeof actual === "number" && typeof expected === "number" && actual <= expected;
    case "in":
      return actualArr.some((a) => expectedArr.includes(a));
    case "nin":
      return !actualArr.some((a) => expectedArr.includes(a));
    case "contains":
      return actualArr.some((a) => 
        typeof a === "string" && expectedArr.some((e) => typeof e === "string" && a.includes(e))
      );
    case "not_contains":
      return !actualArr.some((a) => 
        typeof a === "string" && expectedArr.some((e) => typeof e === "string" && a.includes(e))
      );
    case "regex":
      return actualArr.some((a) => 
        typeof a === "string" && expectedArr.some((e) => typeof e === "string" && new RegExp(e).test(a))
      );
    default:
      return false;
  }
}

function evaluateCondition(context: UserContext, condition: Condition): boolean {
  const actual = getFieldValue(context, condition.field);
  return compareValues(actual, condition.value, condition.op);
}

function evaluateConditionGroup(context: UserContext, group: ConditionGroup): boolean {
  const results = group.conditions.map((c) =>
    "logic" in c ? evaluateConditionGroup(context, c) : evaluateCondition(context, c)
  );

  switch (group.logic) {
    case "AND":
      return results.every((r) => r);
    case "OR":
      return results.some((r) => r);
    case "NOT":
      return !results[0];
    default:
      return false;
  }
}

export function evaluateRuleCondition(context: UserContext, rule: Rule): boolean {
  if ("logic" in rule.condition) {
    return evaluateConditionGroup(context, rule.condition);
  }
  return evaluateCondition(context, rule.condition);
}

// ─────────────────────────────────────────────────────────────────────
// RULE MATCHING & SCORING
// ─────────────────────────────────────────────────────────────────────

function calculateSpecificity(rule: Rule, context: UserContext): number {
  let specificity = 0;
  
  // Band range specificity (narrower = more specific)
  const bandWidth = rule.bandRange[1] - rule.bandRange[0];
  specificity += Math.max(0, 10 - bandWidth);
  
  // Tag specificity
  specificity += rule.tags.length * 0.5;
  
  // Condition complexity
  const conditionStr = JSON.stringify(rule.condition);
  specificity += Math.min(conditionStr.length / 100, 10);
  
  return specificity;
}

function getMatchedFields(rule: Rule, context: UserContext): string[] {
  const fields: string[] = [];
  const extractFields = (cond: RuleCondition) => {
    if ("logic" in cond) {
      cond.conditions.forEach(extractFields);
    } else {
      fields.push(cond.field);
    }
  };
  extractFields(rule.condition);
  return Array.from(new Set(fields));
}

export function matchRules(
  rules: Rule[],
  context: UserContext,
  domain?: RuleDomain
): RuleEvaluationResult {
  const startTime = performance.now();
  const matches: RuleMatch[] = [];
  let rulesEvaluated = 0;

  for (const rule of rules) {
    if (domain && rule.domain !== domain) continue;
    
    // Check band range
    if (context.band < rule.bandRange[0] || context.band > rule.bandRange[1]) continue;
    
    rulesEvaluated++;
    
    if (evaluateRuleCondition(context, rule)) {
      const priorityWeight = PRIORITY_WEIGHTS[rule.priority];
      const specificity = calculateSpecificity(rule, context);
      const score = priorityWeight + specificity;
      
      matches.push({
        rule,
        score,
        matchedFields: getMatchedFields(rule, context),
        reasoning: `Priority: ${rule.priority}, Specificity: ${specificity.toFixed(1)}`,
      });
    }
  }

  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);

  // Handle overriding rules (ABSOLUTE priority)
  const overridingMatch = matches.find((m) => m.rule.isOverriding);
  
  return {
    matches,
    selectedRule: overridingMatch || matches[0],
    fallbackRule: matches[1],
    evaluationTimeMs: performance.now() - startTime,
    rulesEvaluated,
  };
}

// ─────────────────────────────────────────────────────────────────────
// ACTION EXECUTION
// ─────────────────────────────────────────────────────────────────────

export function executeSessionAction(
  action: SessionAction,
  context: UserContext
): {
  steps: Array<{
    widget: string;
    durationSec: number;
    config: WidgetConfig;
    audio?: AudioConfig;
    guideTone?: string;
  }>;
  title: string;
  description: string;
  audio: AudioConfig;
  guideTone: string;
} {
  const steps = action.steps.map((step) => ({
    widget: step.widget,
    durationSec: step.durationSec || 60,
    config: step.config || {},
    audio: step.audio,
    guideTone: step.guideTone,
  }));

  // Apply conditional additions
  if (action.conditionalAdditions) {
    for (const cond of action.conditionalAdditions) {
      // Simple condition evaluation for conditional additions
      if (evaluateSimpleCondition(cond.if, context)) {
        const insertIndex = Math.min(cond.addStepAfter, steps.length);
        steps.splice(insertIndex, 0, {
          widget: cond.step.widget,
          durationSec: cond.step.durationSec || 60,
          config: cond.step.config || {},
          audio: cond.step.audio,
          guideTone: cond.step.guideTone,
        });
      }
    }
  }

  return {
    steps,
    title: action.title || "Session",
    description: action.description || "",
    audio: action.audio || {},
    guideTone: action.guideTone || "neutral",
  };
}

function evaluateSimpleCondition(condition: string, context: UserContext): boolean {
  // Simple condition parser for conditional additions
  // Supports: "daysSinceLastSession >= 14", "mood === 'anxious'", etc.
  try {
    const match = condition.match(/(\w+)\s*(>=|<=|>|<|===|!==)\s*(.+)/);
    if (!match) return false;
    
    const [, field, op, valueStr] = match;
    const actual = getFieldValue(context, field);
    let expected: string = valueStr.trim();
    
    // Parse value
    if (expected === "true") return compareValues(actual, true, op as ComparisonOp);
    if (expected === "false") return compareValues(actual, false, op as ComparisonOp);
    if (!isNaN(Number(expected))) return compareValues(actual, Number(expected), op as ComparisonOp);
    if (expected.startsWith("'") && expected.endsWith("'")) expected = expected.slice(1, -1);
    
    return compareValues(actual, expected, op as ComparisonOp);
  } catch {
    return false;
  }
}

export function executeWidgetSelectionAction(
  action: WidgetSelectionAction,
  context: UserContext
): {
  widget: string;
  config: WidgetConfig;
  rationale: string;
  mustNot: string[];
  mustPairWith: string[];
} {
  return {
    widget: action.widget,
    config: action.config || {},
    rationale: action.rationale || "",
    mustNot: action.mustNot || [],
    mustPairWith: action.mustPairWith || [],
  };
}

export function executeRuleAction(
  action: RuleAction,
  context: UserContext
): unknown {
  if ("steps" in action) {
    return executeSessionAction(action as SessionAction, context);
  }
  if ("widget" in action && !("steps" in action)) {
    return executeWidgetSelectionAction(action as WidgetSelectionAction, context);
  }
  return action;
}

// ─────────────────────────────────────────────────────────────────────
// COMPOSER INTEGRATION
// ─────────────────────────────────────────────────────────────────────

import type { ComposerIntegrationContext } from "../types";

export function applyRuleToComposer(
  ruleMatch: RuleMatch,
  context: UserContext,
  composerContext: ComposerIntegrationContext
): {
  ingredientFilters: Record<string, unknown>;
  slotOverrides: Record<string, string>;
  archetypeAdjustments: Record<string, unknown>;
} {
  const rule = ruleMatch.rule;
  const action = rule.action as RuleAction;

  const result = {
    ingredientFilters: {} as Record<string, unknown>,
    slotOverrides: {} as Record<string, string>,
    archetypeAdjustments: {} as Record<string, unknown>,
  };

  // Apply widget selection rules to ingredient filters
  if ("widget" in action && !("steps" in action)) {
    const widgetAction = action as WidgetSelectionAction;
    result.ingredientFilters.widget = widgetAction.widget;
    result.ingredientFilters.widgetConfig = widgetAction.config;
    
    // Add must-pair constraints
    if (widgetAction.mustPairWith) {
      result.ingredientFilters.mustPairWith = widgetAction.mustPairWith;
    }
    if (widgetAction.mustNot) {
      result.ingredientFilters.forbiddenWidgets = widgetAction.mustNot;
    }
  }

  // Apply session selection rules to archetype adjustments
  if ("steps" in action) {
    const sessionAction = action as SessionAction;
    result.archetypeAdjustments.durationMin = sessionAction.durationMin;
    result.archetypeAdjustments.guideTone = sessionAction.guideTone;
    result.archetypeAdjustments.audio = sessionAction.audio;
    result.archetypeAdjustments.title = sessionAction.title;
    result.archetypeAdjustments.description = sessionAction.description;
    
    // Map steps to archetype slots
    if (sessionAction.steps.length > 0) {
      const slotMapping = mapStepsToSlots(sessionAction.steps, composerContext.archetypeSlots);
      result.slotOverrides = slotMapping;
    }
  }

  return result;
}

function mapStepsToSlots(
  steps: Array<{ widget: string; durationSec?: number; config?: WidgetConfig }>,
  archetypeSlots: Array<{ role: string; share: number; accepts: string[] }>
): Record<string, string> {
  const mapping: Record<string, string> = {};
  
  // Simple mapping: distribute steps across slots proportionally
  const totalSteps = steps.length;
  const slotCount = archetypeSlots.length;
  
  steps.forEach((step, index) => {
    const slotIndex = Math.floor((index / totalSteps) * slotCount);
    const slot = archetypeSlots[Math.min(slotIndex, slotCount - 1)];
    mapping[slot.role] = step.widget;
  });
  
  return mapping;
}
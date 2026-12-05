/**
 * KNOWLEDGE BASE RULES - BARREL EXPORT
 * ────────────────────────────────────────────────
 * Single export for all rule collections.
 */

export * from "./sessionSelectionRules";
export * from "./widgetSelectionRulesPart1";
export * from "./widgetSelectionRulesPart2";
export * from "./stepOrderingRules";
export * from "./archetypeSelectionRules";
export * from "./ingredientSelectionRules";
export * from "./safetyRules";
export * from "./personalizationRules";

// Combined arrays for easy access
import { SESSION_SELECTION_RULES } from "./sessionSelectionRules";
import { ALL_WIDGET_SELECTION_RULES } from "./widgetSelectionRulesPart2";
import { STEP_ORDERING_RULES } from "./stepOrderingRules";
import { ARCHETYPE_SELECTION_RULES } from "./archetypeSelectionRules";
import { INGREDIENT_SELECTION_RULES } from "./ingredientSelectionRules";
import { SAFETY_RULES } from "./safetyRules";
import { PERSONALIZATION_RULES } from "./personalizationRules";
import type { Rule } from "../types";

export const ALL_SESSION_SELECTION_RULES: Rule[] = SESSION_SELECTION_RULES;
export const ALL_WIDGET_SELECTION_RULES_COMBINED: Rule[] = ALL_WIDGET_SELECTION_RULES;
export const ALL_STEP_ORDERING_RULES: Rule[] = STEP_ORDERING_RULES;
export const ALL_ARCHETYPE_SELECTION_RULES: Rule[] = ARCHETYPE_SELECTION_RULES;
export const ALL_INGREDIENT_SELECTION_RULES: Rule[] = INGREDIENT_SELECTION_RULES;
export const ALL_SAFETY_RULES: Rule[] = SAFETY_RULES;
export const ALL_PERSONALIZATION_RULES: Rule[] = PERSONALIZATION_RULES;

export const ALL_BUILTIN_RULES: Rule[] = [
  ...SESSION_SELECTION_RULES,
  ...ALL_WIDGET_SELECTION_RULES,
  ...STEP_ORDERING_RULES,
  ...ARCHETYPE_SELECTION_RULES,
  ...INGREDIENT_SELECTION_RULES,
  ...SAFETY_RULES,
  ...PERSONALIZATION_RULES,
];

// Rule counts by domain
export const RULE_COUNT_BY_DOMAIN = {
  "session-selection": SESSION_SELECTION_RULES.length,
  "widget-selection": ALL_WIDGET_SELECTION_RULES.length,
  "step-ordering": STEP_ORDERING_RULES.length,
  "archetype-selection": ARCHETYPE_SELECTION_RULES.length,
  "ingredient-selection": INGREDIENT_SELECTION_RULES.length,
  "safety": SAFETY_RULES.length,
  "personalization": PERSONALIZATION_RULES.length,
  total: ALL_BUILTIN_RULES.length,
} as const;

// Rule IDs for quick reference
export const SESSION_SELECTION_RULE_IDS = SESSION_SELECTION_RULES.map((r) => r.id);
export const WIDGET_SELECTION_RULE_IDS = ALL_WIDGET_SELECTION_RULES.map((r) => r.id);
export const STEP_ORDERING_RULE_IDS = STEP_ORDERING_RULES.map((r) => r.id);
export const ARCHETYPE_SELECTION_RULE_IDS = ARCHETYPE_SELECTION_RULES.map((r) => r.id);
export const INGREDIENT_SELECTION_RULE_IDS = INGREDIENT_SELECTION_RULES.map((r) => r.id);
export const SAFETY_RULE_IDS = SAFETY_RULES.map((r) => r.id);
export const PERSONALIZATION_RULE_IDS = PERSONALIZATION_RULES.map((r) => r.id);
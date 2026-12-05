/**
 * KNOWLEDGE BASE - COMPLETE EXPORTS
 * ────────────────────────────────────────────────
 * Single entry point for all knowledge base functionality.
 */

// Types
export * from "./types";

// Engine
export * from "./engine/ruleEngine";

// Indexes
export * from "./indexes/ruleIndex";

// Rules
export * from "./rules/sessionSelectionRules";
export * from "./rules/widgetSelectionRulesPart1";
export * from "./rules/widgetSelectionRulesPart2";
export * from "./rules/stepOrderingRules";
export * from "./rules/archetypeSelectionRules";
export * from "./rules/ingredientSelectionRules";
export * from "./rules/safetyRules";
export * from "./rules/personalizationRules";
export * from "./rules"; // barrel export

// Core
export { KnowledgeBase, getKnowledgeBase, resetKnowledgeBase } from "./index";
export { KnowledgeBaseApi, getKnowledgeBaseApi, kbApi, resetKnowledgeBaseApi } from "./api/knowledgeBaseApi";

// Scaling
export * from "./scaling/scaling";

// ─────────────────────────────────────────────────────────────────────
// VERSION & METADATA
// ─────────────────────────────────────────────────────────────────────

export const KNOWLEDGE_BASE_VERSION = "2.0.0";
export const KNOWLEDGE_BASE_BUILD_DATE = "2026-12-03";

export const RULE_COUNTS = {
  "session-selection": 15,
  "widget-selection": 30,
  "step-ordering": 10,
  "archetype-selection": 10,
  "ingredient-selection": 10,
  "safety": 10,
  "personalization": 10,
  total: 95,
} as const;

export const SUPPORTED_DOMAINS = [
  "session-selection",
  "widget-selection",
  "step-ordering",
  "archetype-selection",
  "ingredient-selection",
  "safety",
  "personalization",
] as const;

export const SUPPORTED_PRIORITIES = [
  "ABSOLUTE",
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;
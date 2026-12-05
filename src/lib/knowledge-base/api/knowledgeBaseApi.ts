/**
 * KNOWLEDGE BASE API
 * ────────────────────────────────────────────────
 * REST-like API layer for AI, engine, user, and app consumption.
 * Provides typed endpoints for all knowledge base operations.
 */

import type {
  UserContext,
  Rule,
  RuleDomain,
  RulePriority,
  RuleEvaluationResult,
  SessionCompositionQuery,
  WidgetSelectionQuery,
  KnowledgeBaseStats,
  BatchOperation,
} from "../types";

import { KnowledgeBase, getKnowledgeBase } from "../index";

// ─────────────────────────────────────────────────────────────────────
// API RESPONSE TYPES
// ─────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    timestamp: string;
    requestId: string;
    processingTimeMs: number;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

// ─────────────────────────────────────────────────────────────────────
// API CLASS
// ─────────────────────────────────────────────────────────────────────

export class KnowledgeBaseApi {
  private kb: KnowledgeBase;
  private requestCounter = 0;

  constructor(kb?: KnowledgeBase) {
    this.kb = kb || getKnowledgeBase();
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${++this.requestCounter}`;
  }

  private wrapResponse<T>(data: T, startTime: number): ApiResponse<T> {
    return {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
        processingTimeMs: performance.now() - startTime,
      },
    };
  }

  private wrapError(code: string, message: string, details?: unknown, startTime?: number): ApiResponse<never> {
    return {
      success: false,
      error: { code, message, details },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId(),
        processingTimeMs: startTime ? performance.now() - startTime : 0,
      },
    };
  }

  // ─────────────────────────────────────────────────────────────────
  // SESSION SELECTION ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * POST /api/session/select
   * Select the best session for a user context.
   */
  selectSession(context: UserContext): ApiResponse<RuleEvaluationResult & { composedSession?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectSession(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("SESSION_SELECTION_FAILED", "Failed to select session", error, startTime);
    }
  }

  /**
   * POST /api/session/compose
   * Full session composition with widget selection and composer integration.
   */
  composeSession(query: SessionCompositionQuery): ApiResponse<{
    sessionPlan: RuleEvaluationResult & { composedSession?: unknown };
    widgetPlan: Record<string, RuleEvaluationResult & { widgetSelection?: unknown }>;
    composerAdjustments: unknown;
  }> {
    const startTime = performance.now();
    try {
      const sessionResult = this.kb.selectSession(query);

      const widgetResults: Record<string, RuleEvaluationResult & { widgetSelection?: unknown }> = {};
      const sessionTypes = ["observation", "somatic", "inquiry", "emotion", "sensory", "meta", "breath"] as const;

      for (const sessionType of sessionTypes) {
        widgetResults[sessionType] = this.kb.selectWidget({
          ...query,
          sessionType,
          previousWidgets: query.recentIngredientIds,
        });
      }

      return this.wrapResponse(
        {
          sessionPlan: sessionResult,
          widgetPlan: widgetResults,
          composerAdjustments: {}, // Would need composerContext
        },
        startTime
      );
    } catch (error) {
      return this.wrapError("SESSION_COMPOSITION_FAILED", "Failed to compose session", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // WIDGET SELECTION ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * POST /api/widget/select
   * Select the best widget for a session step.
   */
  selectWidget(query: WidgetSelectionQuery): ApiResponse<RuleEvaluationResult & { widgetSelection?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectWidget(query);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("WIDGET_SELECTION_FAILED", "Failed to select widget", error, startTime);
    }
  }

  /**
   * GET /api/widget/recommendations
   * Get widget recommendations for a session type and context.
   */
  getWidgetRecommendations(
    context: UserContext,
    sessionType: WidgetSelectionQuery["sessionType"],
    limit = 5
  ): ApiResponse<Array<{ widget: string; config: unknown; rationale: string; score: number }>> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectWidget({ ...context, sessionType, previousWidgets: context.recentIngredientIds });

      const recommendations = result.matches
        .slice(0, limit)
        .map((match) => ({
          widget: (match.rule.action as { widget?: string }).widget || "unknown",
          config: (match.rule.action as { config?: unknown }).config || {},
          rationale: (match.rule.action as { rationale?: string }).rationale || match.rule.why,
          score: match.score,
        }));

      return this.wrapResponse(recommendations, startTime);
    } catch (error) {
      return this.wrapError("WIDGET_RECOMMENDATIONS_FAILED", "Failed to get widget recommendations", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // RULE QUERY ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * GET /api/rules
   * Query rules with filters.
   */
  queryRules(params: {
    domain?: RuleDomain;
    band?: number;
    tags?: string[];
    priority?: RulePriority;
    limit?: number;
    offset?: number;
  }): PaginatedResponse<Rule> {
    const startTime = performance.now();
    try {
      const allRules = this.kb.queryRules(params);
      const offset = params.offset || 0;
      const limit = params.limit || 50;
      const paginated = allRules.slice(offset, offset + limit);

      return {
        success: true,
        data: paginated,
        pagination: {
          total: allRules.length,
          limit,
          offset,
          hasMore: offset + limit < allRules.length,
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId(),
          processingTimeMs: performance.now() - startTime,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: { code: "RULE_QUERY_FAILED", message: "Failed to query rules", details: error },
        pagination: { total: 0, limit: params.limit || 50, offset: params.offset || 0, hasMore: false },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId(),
          processingTimeMs: performance.now() - startTime,
        },
      };
    }
  }

  /**
   * GET /api/rules/:id
   * Get a single rule by ID.
   */
  getRule(id: string): ApiResponse<Rule> {
    const startTime = performance.now();
    try {
      const rule = this.kb.getRuleById(id);
      if (!rule) {
        return this.wrapError("RULE_NOT_FOUND", `Rule ${id} not found`, null, startTime);
      }
      return this.wrapResponse(rule, startTime);
    } catch (error) {
      return this.wrapError("RULE_GET_FAILED", "Failed to get rule", error, startTime);
    }
  }

  /**
   * GET /api/rules/stats
   * Get knowledge base statistics.
   */
  getStats(): ApiResponse<KnowledgeBaseStats> {
    const startTime = performance.now();
    try {
      const stats = this.kb.getStats();
      return this.wrapResponse(stats, startTime);
    } catch (error) {
      return this.wrapError("STATS_FAILED", "Failed to get stats", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // RULE MANAGEMENT ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * POST /api/rules
   * Add a new rule.
   */
  addRule(rule: Rule): ApiResponse<Rule> {
    const startTime = performance.now();
    try {
      this.kb.addRule(rule);
      return this.wrapResponse(rule, startTime);
    } catch (error) {
      return this.wrapError("RULE_ADD_FAILED", "Failed to add rule", error, startTime);
    }
  }

  /**
   * POST /api/rules/batch
   * Add multiple rules.
   */
  addRulesBatch(operation: BatchOperation): ApiResponse<{ added: number; failed: number; errors: string[] }> {
    const startTime = performance.now();
    try {
      let added = 0;
      const errors: string[] = [];

      for (const rule of operation.rules) {
        try {
          if (operation.options?.validateConditions) {
            // Validate rule condition structure
            JSON.stringify(rule.condition);
          }
          this.kb.addRule(rule);
          added++;
        } catch (e) {
          errors.push(`Rule ${rule.id}: ${e}`);
        }
      }

      if (operation.options?.rebuildIndexes) {
        // Rebuild would require re-initializing - in production, use incremental updates
      }

      return this.wrapResponse({ added, failed: errors.length, errors }, startTime);
    } catch (error) {
      return this.wrapError("BATCH_ADD_FAILED", "Failed to add rules batch", error, startTime);
    }
  }

  /**
   * DELETE /api/rules/:id
   * Remove a rule.
   */
  removeRule(id: string): ApiResponse<{ removed: boolean }> {
    const startTime = performance.now();
    try {
      const removed = this.kb.removeRule(id);
      return this.wrapResponse({ removed }, startTime);
    } catch (error) {
      return this.wrapError("RULE_REMOVE_FAILED", "Failed to remove rule", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // EXPORT/IMPORT ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * GET /api/export
   * Export all rules.
   */
  exportRules(): ApiResponse<Rule[]> {
    const startTime = performance.now();
    try {
      const rules = this.kb.exportRules();
      return this.wrapResponse(rules, startTime);
    } catch (error) {
      return this.wrapError("EXPORT_FAILED", "Failed to export rules", error, startTime);
    }
  }

  /**
   * POST /api/import
   * Import rules.
   */
  importRules(rules: Rule[]): ApiResponse<{ imported: number }> {
    const startTime = performance.now();
    try {
      this.kb.importRules(rules);
      return this.wrapResponse({ imported: rules.length }, startTime);
    } catch (error) {
      return this.wrapError("IMPORT_FAILED", "Failed to import rules", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // AI/ENGINE SPECIFIC ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * POST /api/ai/compose
   * AI-optimized session composition endpoint.
   * Returns structured data for LLM prompt construction.
   */
  aiComposeSession(context: SessionCompositionQuery): ApiResponse<{
    archetype: { id: string; reason: string; slots: unknown[] };
    steps: Array<{
      widget: string;
      config: unknown;
      durationSec: number;
      whyForYou: string;
      signalRef: string;
    }>;
    meta: {
      guideTone: string;
      audio: unknown;
      title: string;
      description: string;
    };
  }> {
    const startTime = performance.now();
    try {
      const sessionResult = this.kb.selectSession(context);

      if (!sessionResult.selectedRule) {
        return this.wrapError("NO_MATCHING_RULE", "No matching session rule found", null, startTime);
      }

      const action = sessionResult.selectedRule.rule.action as {
        steps?: Array<{ widget: string; durationSec?: number; config?: unknown }>;
        guide_tone?: string;
        audio?: unknown;
        title?: string;
        description?: string;
      };

      const steps = (action.steps || []).map((step, index) => ({
        widget: step.widget,
        config: step.config || {},
        durationSec: step.durationSec || 60,
        whyForYou: `Matched by rule ${sessionResult.selectedRule!.rule.id}: ${sessionResult.selectedRule!.reasoning}`,
        signalRef: `rule:${sessionResult.selectedRule!.rule.id}:step:${index}`,
      }));

      return this.wrapResponse(
        {
          archetype: {
            id: sessionResult.selectedRule.rule.id,
            reason: sessionResult.selectedRule.reasoning,
            slots: steps.map((s, i) => ({ role: `slot_${i}`, widget: s.widget })),
          },
          steps,
          meta: {
            guideTone: action.guide_tone || "neutral",
            audio: action.audio || {},
            title: action.title || "Session",
            description: action.description || "",
          },
        },
        startTime
      );
    } catch (error) {
      return this.wrapError("AI_COMPOSE_FAILED", "AI composition failed", error, startTime);
    }
  }

  /**
   * POST /api/engine/evaluate
   * Engine-optimized rule evaluation for real-time decisions.
   */
  engineEvaluate(context: UserContext, domain?: RuleDomain): ApiResponse<{
    matchedRules: Array<{ ruleId: string; priority: RulePriority; score: number; action: unknown }>;
    selectedAction: unknown;
    evaluationTimeMs: number;
  }> {
    const startTime = performance.now();
    try {
      // Ensure KB is initialized
      this.kb["ensureInitialized"]();
      
      let candidates: Rule[] = [];
      const kb = this.kb as any;
      
      switch (domain) {
        case "session-selection":
          candidates = kb.sessionIndexer.queryForContext(context, domain);
          break;
        case "widget-selection":
          candidates = kb.widgetIndexer.queryForContext(context, domain);
          break;
        case "step-ordering":
          candidates = kb.stepOrderingIndexer.queryForContext(context, domain);
          break;
        case "archetype-selection":
          candidates = kb.archetypeSelectionIndexer.queryForContext(context, domain);
          break;
        case "ingredient-selection":
          candidates = kb.ingredientSelectionIndexer.queryForContext(context, domain);
          break;
        case "safety":
          candidates = kb.safetyIndexer.queryForContext(context, domain);
          break;
        case "personalization":
          candidates = kb.personalizationIndexer.queryForContext(context, domain);
          break;
        default:
          candidates = kb.sessionIndexer.queryForContext(context, domain);
      }

      const result = matchRules(candidates, context, domain);

      return this.wrapResponse(
        {
          matchedRules: result.matches.map((m) => ({
            ruleId: m.rule.id,
            priority: m.rule.priority,
            score: m.score,
            action: m.rule.action,
          })),
          selectedAction: result.selectedRule ? executeRuleAction(result.selectedRule.rule.action, context) : null,
          evaluationTimeMs: result.evaluationTimeMs,
        },
        startTime
      );
    } catch (error) {
      return this.wrapError("ENGINE_EVALUATE_FAILED", "Engine evaluation failed", error, startTime);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // NEW DOMAIN ENDPOINTS
  // ─────────────────────────────────────────────────────────────────

  /**
   * POST /api/step-ordering/select
   * Select step ordering for a session.
   */
  selectStepOrdering(context: UserContext & { 
    archetypeId?: string; 
    hasAnchorStep?: boolean; 
    hasCoreStep?: boolean; 
    hasDeepenStep?: boolean; 
    hasReflectStep?: boolean; 
    stepRoles?: string[];
  }): ApiResponse<RuleEvaluationResult & { stepOrdering?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectStepOrdering(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("STEP_ORDERING_FAILED", "Failed to select step ordering", error, startTime);
    }
  }

  /**
   * POST /api/archetype/select
   * Select archetype for a session.
   */
  selectArchetype(context: UserContext & { 
    preferredArchetype?: string; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasPreviousSession?: boolean;
  }): ApiResponse<RuleEvaluationResult & { archetype?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectArchetype(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("ARCHETYPE_SELECTION_FAILED", "Failed to select archetype", error, startTime);
    }
  }

  /**
   * POST /api/ingredients/select
   * Select ingredients for a slot.
   */
  selectIngredients(context: UserContext & { 
    slotRole: string; 
    slotKind: "practice" | "knowledge" | "reflection" | "micro_action";
    slotDepth?: "light" | "medium" | "deep";
    slotAccepts?: string[];
  }): ApiResponse<RuleEvaluationResult & { ingredients?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.selectIngredients(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("INGREDIENT_SELECTION_FAILED", "Failed to select ingredients", error, startTime);
    }
  }

  /**
   * POST /api/safety/check
   * Run safety checks.
   */
  checkSafety(context: UserContext): ApiResponse<RuleEvaluationResult & { violations?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.checkSafety(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("SAFETY_CHECK_FAILED", "Safety check failed", error, startTime);
    }
  }

  /**
   * POST /api/personalization/get
   * Get personalization adjustments.
   */
  getPersonalization(context: UserContext & { 
    hasPathAffinity?: boolean; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasBlockedChakra?: boolean;
  }): ApiResponse<RuleEvaluationResult & { personalization?: unknown }> {
    const startTime = performance.now();
    try {
      const result = this.kb.getPersonalization(context);
      return this.wrapResponse(result, startTime);
    } catch (error) {
      return this.wrapError("PERSONALIZATION_FAILED", "Personalization failed", error, startTime);
    }
  }
}

// Need to import matchRules and executeRuleAction
import { matchRules, executeRuleAction } from "../engine/ruleEngine";

// ─────────────────────────────────────────────────────────────────────
// SINGLETON API INSTANCE
// ─────────────────────────────────────────────────────────────────────

let _api: KnowledgeBaseApi | null = null;

export function getKnowledgeBaseApi(): KnowledgeBaseApi {
  if (!_api) {
    _api = new KnowledgeBaseApi();
  }
  return _api;
}

export function resetKnowledgeBaseApi(): void {
  _api = null;
}

// ─────────────────────────────────────────────────────────────────────
// CONVENIENCE FUNCTIONS FOR COMMON USE CASES
// ─────────────────────────────────────────────────────────────────────

export const kbApi = {
  // Session selection
  selectSession: (context: UserContext) => getKnowledgeBaseApi().selectSession(context),
  composeSession: (query: SessionCompositionQuery) => getKnowledgeBaseApi().composeSession(query),

  // Widget selection
  selectWidget: (query: WidgetSelectionQuery) => getKnowledgeBaseApi().selectWidget(query),
  getRecommendations: (context: UserContext, sessionType: WidgetSelectionQuery["sessionType"], limit?: number) =>
    getKnowledgeBaseApi().getWidgetRecommendations(context, sessionType, limit),

  // Step ordering
  selectStepOrdering: (context: UserContext & { 
    archetypeId?: string; 
    hasAnchorStep?: boolean; 
    hasCoreStep?: boolean; 
    hasDeepenStep?: boolean; 
    hasReflectStep?: boolean; 
    stepRoles?: string[];
  }) => getKnowledgeBaseApi().selectStepOrdering(context),

  // Archetype selection
  selectArchetype: (context: UserContext & { 
    preferredArchetype?: string; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasPreviousSession?: boolean;
  }) => getKnowledgeBaseApi().selectArchetype(context),

  // Ingredient selection
  selectIngredients: (context: UserContext & { 
    slotRole: string; 
    slotKind: "practice" | "knowledge" | "reflection" | "micro_action";
    slotDepth?: "light" | "medium" | "deep";
    slotAccepts?: string[];
  }) => getKnowledgeBaseApi().selectIngredients(context),

  // Safety
  checkSafety: (context: UserContext) => getKnowledgeBaseApi().checkSafety(context),

  // Personalization
  getPersonalization: (context: UserContext & { 
    hasPathAffinity?: boolean; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasBlockedChakra?: boolean;
  }) => getKnowledgeBaseApi().getPersonalization(context),

  // Rule queries
  queryRules: (params: { domain?: RuleDomain; band?: number; tags?: string[]; priority?: RulePriority; limit?: number; offset?: number }) =>
    getKnowledgeBaseApi().queryRules(params),
  getRule: (id: string) => getKnowledgeBaseApi().getRule(id),
  getStats: () => getKnowledgeBaseApi().getStats(),

  // Rule management
  addRule: (rule: Rule) => getKnowledgeBaseApi().addRule(rule),
  addRulesBatch: (operation: BatchOperation) => getKnowledgeBaseApi().addRulesBatch(operation),
  removeRule: (id: string) => getKnowledgeBaseApi().removeRule(id),

  // Export/Import
  exportRules: () => getKnowledgeBaseApi().exportRules(),
  importRules: (rules: Rule[]) => getKnowledgeBaseApi().importRules(rules),

  // AI/Engine
  aiCompose: (context: SessionCompositionQuery) => getKnowledgeBaseApi().aiComposeSession(context),
  engineEvaluate: (context: UserContext, domain?: RuleDomain) => getKnowledgeBaseApi().engineEvaluate(context, domain),
};
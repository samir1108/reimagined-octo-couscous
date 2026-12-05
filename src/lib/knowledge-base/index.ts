/**
 * KNOWLEDGE BASE — MAIN ENTRY POINT
 * ────────────────────────────────────────────────
 * Unified knowledge base integrating session selection, widget selection,
 * and composer framework. Designed for 100M+ rules scale.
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
  ComposerIntegrationContext,
} from "./types";

import { RuleIndexer, createRuleIndexer } from "./indexes/ruleIndex";
import { matchRules, executeRuleAction, applyRuleToComposer } from "./engine/ruleEngine";
import { 
  SESSION_SELECTION_RULES,
  ALL_WIDGET_SELECTION_RULES,
  STEP_ORDERING_RULES,
  ARCHETYPE_SELECTION_RULES,
  INGREDIENT_SELECTION_RULES,
  SAFETY_RULES,
  PERSONALIZATION_RULES,
} from "./rules";

// Local type definitions for composer integration
interface Archetype {
  id: string;
  label: string;
  description: string;
  preferredGates: string[];
  durationRangeMin: [number, number];
  energyFit: Array<"low" | "medium" | "high">;
  slots: Array<{
    role: string;
    share: number;
    accepts: Array<"practice" | "knowledge" | "reflection" | "micro_action">;
    practiceBias?: string[];
    depth?: "light" | "medium" | "deep";
  }>;
  toneWords: string[];
}

interface Ingredient {
  id: string;
  kind: "practice" | "knowledge" | "reflection" | "micro_action";
  label: string;
  summary?: string;
  defaultMinutes: number;
  practice?: string;
  loopTargets?: string[];
  bandRange?: [number, number];
  energyFit?: Array<"low" | "medium" | "high">;
  gateFit?: Array<"morning" | "midday" | "evening" | "night">;
  depth: "light" | "medium" | "deep";
  route?: string;
  body?: string;
  icon?: string;
  paths?: Array<"raja" | "jnana" | "karma" | "bhakti">;
  dimensions?: Array<"body" | "emotion" | "thought" | "awareness">;
  minJourneyDay?: number;
  settlesChitta?: string[];
}

// ─────────────────────────────────────────────────────────────────────
// KNOWLEDGE BASE CLASS
// ─────────────────────────────────────────────────────────────────────

export class KnowledgeBase {
  private sessionIndexer: RuleIndexer;
  private widgetIndexer: RuleIndexer;
  private stepOrderingIndexer: RuleIndexer;
  private archetypeSelectionIndexer: RuleIndexer;
  private ingredientSelectionIndexer: RuleIndexer;
  private safetyIndexer: RuleIndexer;
  private personalizationIndexer: RuleIndexer;
  private allRules: Rule[] = [];
  private initialized = false;

  constructor() {
    this.sessionIndexer = createRuleIndexer();
    this.widgetIndexer = createRuleIndexer();
    this.stepOrderingIndexer = createRuleIndexer();
    this.archetypeSelectionIndexer = createRuleIndexer();
    this.ingredientSelectionIndexer = createRuleIndexer();
    this.safetyIndexer = createRuleIndexer();
    this.personalizationIndexer = createRuleIndexer();
  }

  // ─────────────────────────────────────────────────────────────────
  // INITIALIZATION
  // ─────────────────────────────────────────────────────────────────

  initialize(customRules?: Rule[]): void {
    if (this.initialized) return;

    // Load built-in rules
    const builtInRules = [
      ...SESSION_SELECTION_RULES,
      ...ALL_WIDGET_SELECTION_RULES,
      ...STEP_ORDERING_RULES,
      ...ARCHETYPE_SELECTION_RULES,
      ...INGREDIENT_SELECTION_RULES,
      ...SAFETY_RULES,
      ...PERSONALIZATION_RULES,
    ];

    // Add custom rules if provided
    const allRules = customRules ? [...builtInRules, ...customRules] : builtInRules;

    this.allRules = allRules;
    this.sessionIndexer.buildIndex(builtInRules.filter((r) => r.domain === "session-selection"));
    this.widgetIndexer.buildIndex(builtInRules.filter((r) => r.domain === "widget-selection"));
    this.stepOrderingIndexer.buildIndex(builtInRules.filter((r) => r.domain === "step-ordering"));
    this.archetypeSelectionIndexer.buildIndex(builtInRules.filter((r) => r.domain === "archetype-selection"));
    this.ingredientSelectionIndexer.buildIndex(builtInRules.filter((r) => r.domain === "ingredient-selection"));
    this.safetyIndexer.buildIndex(builtInRules.filter((r) => r.domain === "safety"));
    this.personalizationIndexer.buildIndex(builtInRules.filter((r) => r.domain === "personalization"));

    this.initialized = true;
  }

  // ─────────────────────────────────────────────────────────────────
  // SESSION SELECTION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Select the best session rule for a user context.
   * Returns the composed session plan.
   */
  selectSession(context: UserContext): RuleEvaluationResult & {
    composedSession?: ReturnType<typeof executeRuleAction>;
  } {
    this.ensureInitialized();

    // Get candidate rules for this context
    const candidates = this.sessionIndexer.queryForContext(context, "session-selection");

    // Match and score rules
    const result = matchRules(candidates, context, "session-selection");

    // Execute the selected rule's action
    let composedSession;
    if (result.selectedRule) {
      composedSession = executeRuleAction(result.selectedRule.rule.action, context);
    }

    return { ...result, composedSession };
  }

  // ─────────────────────────────────────────────────────────────────
  // WIDGET SELECTION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Select the best widget for a given session step context.
   */
  selectWidget(query: WidgetSelectionQuery): RuleEvaluationResult & {
    widgetSelection?: ReturnType<typeof executeRuleAction>;
  } {
    this.ensureInitialized();

    // Build extended context for widget selection
    const context: UserContext & {
      sessionType: WidgetSelectionQuery["sessionType"];
      composingObservationStep: boolean;
      composingBodySensationStep: boolean;
      composingBreathStep: boolean;
      composingBodyStep: boolean;
      previousStepWasBodyObservation: boolean;
      consecutiveObservationWidgetCount: number;
    } = {
      ...query,
      sessionType: query.sessionType,
      composingObservationStep: query.sessionType === "observation",
      composingBodySensationStep: query.sessionType === "somatic",
      composingBreathStep: query.sessionType === "breath",
      composingBodyStep: query.sessionType === "somatic",
      previousStepWasBodyObservation: query.previousWidgets.some((w) =>
        ["bodySensationMap", "tensionSlider"].includes(w)
      ),
      consecutiveObservationWidgetCount: this.countConsecutiveObservationWidgets(query.previousWidgets),
    };

    // Get candidate rules
    const candidates = this.widgetIndexer.queryForContext(context, "widget-selection");

    // Match and score
    const result = matchRules(candidates, context, "widget-selection");

    // Execute widget selection action
    let widgetSelection;
    if (result.selectedRule) {
      widgetSelection = executeRuleAction(result.selectedRule.rule.action, context);
    }

    return { ...result, widgetSelection };
  }

  // ─────────────────────────────────────────────────────────────────
  // STEP ORDERING
  // ─────────────────────────────────────────────────────────────────

  /**
   * Select step ordering rules for a session context.
   */
  selectStepOrdering(context: UserContext & { 
    archetypeId?: string; 
    hasAnchorStep?: boolean; 
    hasCoreStep?: boolean; 
    hasDeepenStep?: boolean; 
    hasReflectStep?: boolean; 
    stepRoles?: string[];
  }): RuleEvaluationResult & { stepOrdering?: unknown } {
    this.ensureInitialized();
    const candidates = this.stepOrderingIndexer.queryForContext(context, "step-ordering");
    const result = matchRules(candidates, context, "step-ordering");
    let stepOrdering;
    if (result.selectedRule) {
      stepOrdering = executeRuleAction(result.selectedRule.rule.action, context);
    }
    return { ...result, stepOrdering };
  }

  // ─────────────────────────────────────────────────────────────────
  // ARCHETYPE SELECTION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Select the best archetype for a user context.
   */
  selectArchetype(context: UserContext & { 
    preferredArchetype?: string; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasPreviousSession?: boolean;
  }): RuleEvaluationResult & { archetype?: unknown } {
    this.ensureInitialized();
    const candidates = this.archetypeSelectionIndexer.queryForContext(context, "archetype-selection");
    const result = matchRules(candidates, context, "archetype-selection");
    let archetype;
    if (result.selectedRule) {
      archetype = executeRuleAction(result.selectedRule.rule.action, context);
    }
    return { ...result, archetype };
  }

  // ─────────────────────────────────────────────────────────────────
  // INGREDIENT SELECTION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Select ingredients for a specific slot.
   */
  selectIngredients(context: UserContext & { 
    slotRole: string; 
    slotKind: "practice" | "knowledge" | "reflection" | "micro_action";
    slotDepth?: "light" | "medium" | "deep";
    slotAccepts?: string[];
  }): RuleEvaluationResult & { ingredients?: unknown } {
    this.ensureInitialized();
    const candidates = this.ingredientSelectionIndexer.queryForContext(context, "ingredient-selection");
    const result = matchRules(candidates, context, "ingredient-selection");
    let ingredients;
    if (result.selectedRule) {
      ingredients = executeRuleAction(result.selectedRule.rule.action, context);
    }
    return { ...result, ingredients };
  }

  // ─────────────────────────────────────────────────────────────────
  // SAFETY CHECK
  // ─────────────────────────────────────────────────────────────────

  /**
   * Run safety checks on a context. Returns any safety violations.
   */
  checkSafety(context: UserContext): RuleEvaluationResult & { violations?: unknown } {
    this.ensureInitialized();
    const candidates = this.safetyIndexer.queryForContext(context, "safety");
    const result = matchRules(candidates, context, "safety");
    let violations;
    if (result.selectedRule) {
      violations = executeRuleAction(result.selectedRule.rule.action, context);
    }
    return { ...result, violations };
  }

  // ─────────────────────────────────────────────────────────────────
  // PERSONALIZATION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Get personalization adjustments for a context.
   */
  getPersonalization(context: UserContext & { 
    hasPathAffinity?: boolean; 
    hasActiveTheme?: boolean; 
    hasUnconsumedWhisper?: boolean;
    hasBlockedChakra?: boolean;
  }): RuleEvaluationResult & { personalization?: unknown } {
    this.ensureInitialized();
    const candidates = this.personalizationIndexer.queryForContext(context, "personalization");
    const result = matchRules(candidates, context, "personalization");
    let personalization;
    if (result.selectedRule) {
      personalization = executeRuleAction(result.selectedRule.rule.action, context);
    }
    return { ...result, personalization };
  }

  private countConsecutiveObservationWidgets(widgets: string[]): number {
    const observationWidgets = new Set([
      "thoughtStream",
      "thoughtObservatory",
      "thoughtLabeler",
      "thoughtCompassion",
      "observerDistance",
      "emotionWheel",
      "emotionTimeline",
      "emotionBodyMap",
      "emotionAcceptance",
      "bodySensationMap",
      "tensionSlider",
      "bodyRelease",
      "breathMirror",
      "breathRhythm",
      "breathBodyFusion",
      "soundMap",
      "soundBath",
      "sightAnchor",
      "touchTexture",
      "tasteNote",
      "smellNote",
      "sensoryInventory",
      "sensoryGap",
      "sensoryOverlap",
      "witnessMeter",
      "witnessSeat",
      "observerPosition",
      "metaThought",
      "awarenessTexture",
      "awarenessField",
    ]);

    let count = 0;
    for (let i = widgets.length - 1; i >= 0; i--) {
      if (observationWidgets.has(widgets[i])) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }

  // ─────────────────────────────────────────────────────────────────
  // COMPOSER INTEGRATION
  // ─────────────────────────────────────────────────────────────────

  /**
   * Apply knowledge base rules to composer context.
   * Returns ingredient filters, slot overrides, and archetype adjustments.
   */
  applyToComposer(
    context: UserContext,
    composerContext: ComposerIntegrationContext
  ): {
    sessionResult: ReturnType<typeof this.selectSession>;
    widgetResults: Map<string, ReturnType<typeof this.selectWidget>>;
    composerAdjustments: ReturnType<typeof applyRuleToComposer>;
  } {
    this.ensureInitialized();

    // Get session selection
    const sessionResult = this.selectSession(context);

    // Get widget selections for each slot type
    const widgetResults = new Map<string, ReturnType<typeof this.selectWidget>>();
    const sessionTypes: WidgetSelectionQuery["sessionType"][] = [
      "observation",
      "somatic",
      "inquiry",
      "emotion",
      "sensory",
      "meta",
      "breath",
    ];

    for (const sessionType of sessionTypes) {
      const widgetResult = this.selectWidget({
        ...context,
        sessionType,
        archetypeSlot: composerContext.archetypeSlots[0]?.role,
        previousWidgets: context.recentIngredientIds,
      });
      widgetResults.set(sessionType, widgetResult);
    }

    // Apply rules to composer
    let composerAdjustments: ReturnType<typeof applyRuleToComposer> = {
      ingredientFilters: {},
      slotOverrides: {},
      archetypeAdjustments: {},
    };

    if (sessionResult.selectedRule) {
      composerAdjustments = applyRuleToComposer(
        sessionResult.selectedRule,
        context,
        composerContext
      );
    }

    // Also apply widget rules
    const widgetResultValues = Array.from(widgetResults.values());
    for (const widgetResult of widgetResultValues) {
      if (widgetResult.selectedRule) {
        const widgetAdjustments = applyRuleToComposer(
          widgetResult.selectedRule,
          context,
          composerContext
        );
        // Merge adjustments
        composerAdjustments.ingredientFilters = {
          ...composerAdjustments.ingredientFilters,
          ...widgetAdjustments.ingredientFilters,
        };
        composerAdjustments.slotOverrides = {
          ...composerAdjustments.slotOverrides,
          ...widgetAdjustments.slotOverrides,
        };
      }
    }

    return { sessionResult, widgetResults, composerAdjustments };
  }

  // ─────────────────────────────────────────────────────────────────
  // QUERY API
  // ─────────────────────────────────────────────────────────────────

  /**
   * Query rules by various criteria.
   */
  queryRules(query: {
    domain?: RuleDomain;
    band?: number;
    tags?: string[];
    priority?: RulePriority;
    limit?: number;
    offset?: number;
  }): Rule[] {
    this.ensureInitialized();

    let rules = this.allRules;

    if (query.domain) {
      rules = rules.filter((r) => r.domain === query.domain);
    }

    if (query.band !== undefined) {
      rules = rules.filter((r) => r.bandRange[0] <= query.band! && r.bandRange[1] >= query.band!);
    }

    if (query.tags && query.tags.length > 0) {
      rules = rules.filter((r) => query.tags!.some((t) => r.tags.includes(t)));
    }

    if (query.priority) {
      rules = rules.filter((r) => r.priority === query.priority);
    }

    // Sort by priority weight desc, then by id
    const priorityWeight: Record<RulePriority, number> = {
      ABSOLUTE: 5,
      CRITICAL: 4,
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    };
    rules.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority] || a.id.localeCompare(b.id));

    const offset = query.offset || 0;
    const limit = query.limit || 100;
    return rules.slice(offset, offset + limit);
  }

  /**
   * Get a rule by ID.
   */
  getRuleById(id: string): Rule | undefined {
    this.ensureInitialized();
    return (
      this.sessionIndexer.getRuleById(id) || 
      this.widgetIndexer.getRuleById(id) ||
      this.stepOrderingIndexer.getRuleById(id) ||
      this.archetypeSelectionIndexer.getRuleById(id) ||
      this.ingredientSelectionIndexer.getRuleById(id) ||
      this.safetyIndexer.getRuleById(id) ||
      this.personalizationIndexer.getRuleById(id)
    );
  }

  /**
   * Get statistics about the knowledge base.
   */
  getStats(): KnowledgeBaseStats {
    this.ensureInitialized();
    const sessionStats = this.sessionIndexer.getStats();
    const widgetStats = this.widgetIndexer.getStats();
    const stepOrderingStats = this.stepOrderingIndexer.getStats();
    const archetypeSelectionStats = this.archetypeSelectionIndexer.getStats();
    const ingredientSelectionStats = this.ingredientSelectionIndexer.getStats();
    const safetyStats = this.safetyIndexer.getStats();
    const personalizationStats = this.personalizationIndexer.getStats();

    return {
      totalRules: this.allRules.length,
      rulesByDomain: {
        "session-selection": sessionStats.rulesByDomain["session-selection"] || 0,
        "widget-selection": widgetStats.rulesByDomain["widget-selection"] || 0,
        "step-ordering": stepOrderingStats.rulesByDomain["step-ordering"] || 0,
        "archetype-selection": archetypeSelectionStats.rulesByDomain["archetype-selection"] || 0,
        "ingredient-selection": ingredientSelectionStats.rulesByDomain["ingredient-selection"] || 0,
        "safety": safetyStats.rulesByDomain["safety"] || 0,
        "personalization": personalizationStats.rulesByDomain["personalization"] || 0,
      },
      rulesByPriority: sessionStats.rulesByPriority,
      rulesByBand: sessionStats.rulesByBand,
      indexSizes: {
        ...sessionStats.indexSizes,
        ...widgetStats.indexSizes,
        ...stepOrderingStats.indexSizes,
        ...archetypeSelectionStats.indexSizes,
        ...ingredientSelectionStats.indexSizes,
        ...safetyStats.indexSizes,
        ...personalizationStats.indexSizes,
      },
      lastUpdated: new Date().toISOString(),
    };
  }

  // ─────────────────────────────────────────────────────────────────
  // RULE MANAGEMENT
  // ─────────────────────────────────────────────────────────────────

  /**
   * Add a custom rule to the knowledge base.
   */
  addRule(rule: Rule): void {
    this.ensureInitialized();
    this.allRules.push(rule);

    if (rule.domain === "session-selection") {
      this.sessionIndexer.addRule(rule);
    } else if (rule.domain === "widget-selection") {
      this.widgetIndexer.addRule(rule);
    }
  }

  /**
   * Add multiple custom rules.
   */
  addRules(rules: Rule[]): void {
    for (const rule of rules) {
      this.addRule(rule);
    }
  }

  /**
   * Remove a rule by ID.
   */
  removeRule(ruleId: string): boolean {
    this.ensureInitialized();
    const rule = this.getRuleById(ruleId);
    if (!rule) return false;

    this.allRules = this.allRules.filter((r) => r.id !== ruleId);

    if (rule.domain === "session-selection") {
      return this.sessionIndexer.removeRule(ruleId);
    } else if (rule.domain === "widget-selection") {
      return this.widgetIndexer.removeRule(ruleId);
    }
    return false;
  }

  // ─────────────────────────────────────────────────────────────────
  // UTILITIES
  // ─────────────────────────────────────────────────────────────────

  private ensureInitialized(): void {
    if (!this.initialized) {
      this.initialize();
    }
  }

  /**
   * Export all rules for backup/sync.
   */
  exportRules(): Rule[] {
    return [...this.allRules];
  }

  /**
   * Import rules from backup.
   */
  importRules(rules: Rule[]): void {
    this.initialize(rules);
  }
}

// ─────────────────────────────────────────────────────────────────────
// SINGLETON INSTANCE
// ─────────────────────────────────────────────────────────────────────

let _knowledgeBase: KnowledgeBase | null = null;

export function getKnowledgeBase(): KnowledgeBase {
  if (!_knowledgeBase) {
    _knowledgeBase = new KnowledgeBase();
  }
  return _knowledgeBase;
}

export function resetKnowledgeBase(): void {
  _knowledgeBase = null;
}

// ─────────────────────────────────────────────────────────────────────
// CONVENIENCE FUNCTIONS
// ─────────────────────────────────────────────────────────────────────

export async function composeSessionForUser(
  context: SessionCompositionQuery
): Promise<{
  sessionPlan: ReturnType<KnowledgeBase["selectSession"]>;
  widgetPlan: Map<string, ReturnType<KnowledgeBase["selectWidget"]>>;
  composerAdjustments: ReturnType<KnowledgeBase["applyToComposer"]>["composerAdjustments"];
}> {
  const kb = getKnowledgeBase();
  const sessionResult = kb.selectSession(context);
  const widgetResults = new Map();

  const sessionTypes = ["observation", "somatic", "inquiry", "emotion", "sensory", "meta", "breath"] as const;
  for (const sessionType of sessionTypes) {
    widgetResults.set(sessionType, kb.selectWidget({ ...context, sessionType, previousWidgets: context.recentIngredientIds }));
  }

  return {
    sessionPlan: sessionResult,
    widgetPlan: widgetResults,
    composerAdjustments: {
      ingredientFilters: {},
      slotOverrides: {},
      archetypeAdjustments: {},
    }, // Would need composerContext to compute
  };
}

export function selectWidgetForStep(
  context: UserContext,
  sessionType: WidgetSelectionQuery["sessionType"],
  previousWidgets: string[]
): ReturnType<KnowledgeBase["selectWidget"]> {
  const kb = getKnowledgeBase();
  return kb.selectWidget({ ...context, sessionType, previousWidgets });
}
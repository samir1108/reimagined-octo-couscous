/**
 * KNOWLEDGE BASE TYPES
 * ────────────────────────────────────────────────
 * Core types for the rule-based knowledge base system.
 * Supports session selection, widget selection, and future rule domains.
 * Designed to scale to 100M+ rules with efficient indexing.
 */

// Local type definitions to avoid external dependencies
export type Practice = 
  | "observe" | "inquiry" | "bhakti" | "witness" 
  | "karma" | "breath" | "body" | "jnana" 
  | "raja" | "tantra" | "neuro" | "kriya";

export type Gate = "morning" | "midday" | "evening" | "night";
export type Energy = "low" | "medium" | "high";
export type Depth = "light" | "medium" | "deep";

// ─────────────────────────────────────────────────────────────────────
// USER CONTEXT — Input for rule evaluation
// ─────────────────────────────────────────────────────────────────────

export interface UserContext {
  // Identity & progression
  userId: string;
  band: number;                    // V-band 0-10
  vLevel: number;                  // V-level 0-1000+
  journeyDay: number;              // Days since first session
  completedSessions: number;       // Total completed sessions

  // Current state
  timeOfDay: Gate;                 // morning | midday | evening | night
  hour: number;                    // 0-23
  energyLevel: Energy;             // low | medium | high
  mood: string;                    // free-form, normalized to enum
  moodTags: string[];              // parsed mood tags

  // Loops & patterns
  activeLoops: string[];           // e.g., ["anxiety", "validation-seeking", "overthinking"]
  activeLoopsCount: number;
  crisisFlag: boolean;
  crisisKeywords: string[];

  // History
  daysSinceLastSession: number;
  recentIngredientIds: string[];   // last N ingredient IDs used
  recentArchetypeIds: string[];    // last N archetype IDs used
  hasCompletedWidget: Record<string, number>; // widgetId -> count
  lastJournalEntries: string[];    // last 3 journal entries

  // Physical
  sleepHoursLastNight?: number;

  // Practice levels (0-3 per practice)
  practiceLevels: Partial<Record<Practice, number>>;

  // Flags
  flags: {
    depressionSuspected: boolean;
    anxietySuspected: boolean;
    traumaSuspected: boolean;
    bypassingActive: boolean;
    perfectionismActive: boolean;
    overthinkingActive: boolean;
    alexithymiaSuspected: boolean;
    dissociationSuspected: boolean;
    sensoryOverwhelmActive: boolean;
    shameSpiralActive: boolean;
    validationSeekingActive: boolean;
    controlLoopActive: boolean;
    insomniaActive: boolean;
    panicSuspected: boolean;
    eatingDisorderSuspected: boolean;
    sensoryProcessingDisorderSuspected: boolean;
    adhdSuspected: boolean;
    psychosisSuspected: boolean;
    spiritualEmergencySuspected: boolean;
    narcissisticPatternSuspected: boolean;
  };

  // Preferences
  lengthPreferenceMin?: number;    // user's preferred session length
  preferredArchetype?: string;     // explicit user override

  // Extended context for rule matching (populated by selectors)
  sessionType?: "observation" | "somatic" | "inquiry" | "emotion" | "sensory" | "meta" | "breath";
  composingObservationStep?: boolean;
  composingBodySensationStep?: boolean;
  composingBreathStep?: boolean;
  composingBodyStep?: boolean;
  previousStepWasBodyObservation?: boolean;
  consecutiveObservationWidgetCount?: number;
  composingSession?: boolean;
  hasAnchorStep?: boolean;
  hasCoreStep?: boolean;
  hasDeepenStep?: boolean;
  hasReflectStep?: boolean;
  stepRoles?: string[];
  slotRole?: string;
  slotKind?: "practice" | "knowledge" | "reflection" | "micro_action";
  slotDepth?: "light" | "medium" | "deep";
  slotAccepts?: string[];
  hasPathAffinity?: boolean;
  hasActiveTheme?: boolean;
  hasUnconsumedWhisper?: boolean;
  hasPreviousSession?: boolean;
  hasBlockedChakra?: boolean;
  isWeekend?: boolean;
  composingMetaObservationStep?: boolean;
  widgetChoice?: "witnessMeter" | "witnessSeat";
  tensionSliderValue?: number;
}

// ─────────────────────────────────────────────────────────────────────
// CONDITION TYPES — Structured rule conditions
// ─────────────────────────────────────────────────────────────────────

export type ComparisonOp = 
  | "eq" | "neq" 
  | "gt" | "gte" | "lt" | "lte" 
  | "in" | "nin" 
  | "contains" | "not_contains"
  | "regex";

export interface Condition {
  field: string;                    // dot-notation path: "band", "activeLoops", "flags.anxietySuspected"
  op: ComparisonOp;
  value: unknown;
}

export interface ConditionGroup {
  logic: "AND" | "OR" | "NOT";
  conditions: (Condition | ConditionGroup)[];
}

export type RuleCondition = Condition | ConditionGroup;

// ─────────────────────────────────────────────────────────────────────
// ACTION TYPES — Structured rule actions
// ─────────────────────────────────────────────────────────────────────

export interface WidgetConfig {
  [key: string]: unknown;
}

export interface StepAction {
  widget: string;
  durationSec?: number;
  config?: WidgetConfig;
  audio?: AudioConfig;
  guideTone?: string;
}

export interface AudioConfig {
  start?: string;
  middle?: string;
  end?: string;
  sequence?: string[];
  single?: string;
  allowed?: string[];
  forbidden?: string[];
}

export interface ConditionalAddition {
  if: string;                       // condition expression
  addStepAfter: number;             // step index (0-based)
  step: StepAction;
}

export interface SessionAction {
  durationMin: number;
  stepCount: number;
  steps: StepAction[];
  conditionalAdditions?: ConditionalAddition[];
  audio?: AudioConfig;
  guideTone?: string;
  title?: string;
  description?: string;
  titleVariants?: string[];
  descriptionMustContain?: string[];
  hardConstraints?: string[];
  allowedWidgets?: string[];
  forbiddenWidgets?: string[];
  doNotComposeSession?: boolean;
  returnSingleStep?: {
    widget: string;
    text: string;
    cta?: string;
  };
  sessionEndsAfterAcknowledgment?: boolean;
  noFollowUpOffered?: boolean;
}

export interface WidgetSelectionAction {
  widget: string;
  config?: WidgetConfig;
  rationale?: string;
  mustNot?: string[];
  mustPairWith?: string[];
}

export type RuleAction = SessionAction | WidgetSelectionAction | Record<string, unknown>;

// ─────────────────────────────────────────────────────────────────────
// RULE DEFINITION
// ─────────────────────────────────────────────────────────────────────

export type RuleDomain = 
  | "session-selection" 
  | "widget-selection" 
  | "step-ordering" 
  | "archetype-selection"
  | "ingredient-selection"
  | "safety"
  | "personalization";

export type RulePriority = "ABSOLUTE" | "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface Rule {
  id: string;                       // e.g., "R-SS-001", "R-WS-001"
  name: string;
  title: string;
  domain: RuleDomain;
  bandRange: [number, number];      // inclusive band range
  priority: RulePriority;
  tags: string[];
  condition: RuleCondition;
  action: RuleAction;
  why: string;
  contraindications?: string[];
  noExceptions?: boolean;
  isOverriding?: boolean;           // absolute priority, overrides all
  examples?: Array<{
    user: string;
    sessionShape?: string;
    outcome?: string;
  }>;
  sources?: string[];
  relatedRules?: string[];
}

// ─────────────────────────────────────────────────────────────────────
// RULE MATCH RESULT
// ─────────────────────────────────────────────────────────────────────

export interface RuleMatch {
  rule: Rule;
  score: number;                    // priority weight + specificity
  matchedFields: string[];
  reasoning: string;
}

export interface RuleEvaluationResult {
  matches: RuleMatch[];
  selectedRule?: RuleMatch;         // highest priority match
  fallbackRule?: RuleMatch;         // if no match, default rule
  evaluationTimeMs: number;
  rulesEvaluated: number;
}

// ─────────────────────────────────────────────────────────────────────
// QUERY API TYPES
// ─────────────────────────────────────────────────────────────────────

export interface RuleQuery {
  domain?: RuleDomain;
  band?: number;
  tags?: string[];
  priority?: RulePriority;
  limit?: number;
  offset?: number;
}

export interface SessionCompositionQuery extends UserContext {
  timeBudgetMin: number;
  intent?: string;
}

export interface WidgetSelectionQuery extends UserContext {
  sessionType: "observation" | "somatic" | "inquiry" | "emotion" | "sensory" | "meta" | "breath";
  archetypeSlot?: string;
  previousWidgets: string[];
}

export interface KnowledgeBaseStats {
  totalRules: number;
  rulesByDomain: Record<RuleDomain, number>;
  rulesByPriority: Record<RulePriority, number>;
  rulesByBand: Record<number, number>;
  indexSizes: Record<string, number>;
  lastUpdated: string;
}

// ─────────────────────────────────────────────────────────────────────
// COMPOSER INTEGRATION TYPES
// ─────────────────────────────────────────────────────────────────────

export interface ComposerIntegrationContext {
  archetypeId: string;
  archetypeSlots: Array<{
    role: string;
    share: number;
    accepts: string[];
  }>;
  timeBudgetMin: number;
}

// ─────────────────────────────────────────────────────────────────────
// SCALING TYPES
// ─────────────────────────────────────────────────────────────────────

export interface ShardConfig {
  shardCount: number;
  shardKey: "band" | "domain" | "priority" | "userId" | "hash";
  replicationFactor: number;
}

export interface CacheConfig {
  enabled: boolean;
  ttlMs: number;
  maxSize: number;
  strategy: "lru" | "lfu" | "fifo";
}

export interface BatchOperation {
  type: "insert" | "update" | "delete" | "upsert";
  rules: Rule[];
  options?: {
    validateConditions?: boolean;
    rebuildIndexes?: boolean;
    async?: boolean;
  };
}
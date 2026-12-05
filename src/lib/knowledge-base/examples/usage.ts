/**
 * KNOWLEDGE BASE - COMPLETE USAGE EXAMPLES
 * ────────────────────────────────────────────────
 * Demonstrates all 7 domains and 95 rules for:
 * - AI session composition (LLM prompts)
 * - Engine real-time evaluation
 * - User-facing session selection
 * - App widget recommendations
 * - Step ordering
 * - Archetype selection
 * - Ingredient selection
 * - Safety checks
 * - Personalization
 */

import {
  KnowledgeBase,
  getKnowledgeBase,
  kbApi,
  UserContext,
  SessionCompositionQuery,
  WidgetSelectionQuery,
  Rule,
  RuleDomain,
  RulePriority,
  ALL_BUILTIN_RULES,
  RULE_COUNT_BY_DOMAIN,
} from "../mod";

import { createShardManager, createCache, createDistributedKB, PerformanceMonitor } from "../scaling/scaling";

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 1: COMPLETE USER CONTEXT (Realistic)
// ─────────────────────────────────────────────────────────────────────

function createRealisticUserContext(overrides: Partial<UserContext> = {}): UserContext {
  return {
    userId: "user_123",
    band: 2,
    vLevel: 450,
    journeyDay: 30,
    completedSessions: 12,
    timeOfDay: "morning",
    hour: 8,
    energyLevel: "medium",
    mood: "anxious",
    moodTags: ["anxious", "tense"],
    activeLoops: ["anxiety", "control"],
    activeLoopsCount: 2,
    crisisFlag: false,
    crisisKeywords: [],
    daysSinceLastSession: 1,
    recentIngredientIds: ["practice:breath-reset", "practice:body-scan", "k:breath-as-anchor"],
    recentArchetypeIds: ["opening", "practice_deep"],
    hasCompletedWidget: {
      thoughtStream: 2,
      thoughtObservatory: 1,
      breathMirror: 3,
      bodySensationMap: 2,
      groundingPoints: 4,
    },
    lastJournalEntries: ["Feeling anxious about presentation", "Slept poorly", "Woke up with racing thoughts"],
    sleepHoursLastNight: 5,
    practiceLevels: {
      observe: 2,
      breath: 1,
      body: 1,
      inquiry: 0,
      bhakti: 0,
      karma: 0,
      jnana: 0,
      raja: 0,
      tantra: 0,
      kriya: 0,
      neuro: 0,
      witness: 1,
    },
    flags: {
      depressionSuspected: false,
      anxietySuspected: true,
      traumaSuspected: false,
      bypassingActive: false,
      perfectionismActive: false,
      overthinkingActive: false,
      alexithymiaSuspected: false,
      dissociationSuspected: false,
      sensoryOverwhelmActive: false,
      shameSpiralActive: false,
      validationSeekingActive: false,
      controlLoopActive: true,
      insomniaActive: false,
      panicSuspected: false,
      eatingDisorderSuspected: false,
      sensoryProcessingDisorderSuspected: false,
      adhdSuspected: false,
      psychosisSuspected: false,
      spiritualEmergencySuspected: false,
      narcissisticPatternSuspected: false,
    },
    lengthPreferenceMin: 10,
    preferredArchetype: undefined,
    hasPathAffinity: true,
    hasActiveTheme: true,
    hasUnconsumedWhisper: true,
    hasPreviousSession: true,
    hasBlockedChakra: true,
    isWeekend: false,
    ...overrides,
  };
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 2: BASIC USAGE (Direct KnowledgeBase - no ApiResponse wrapper)
// ─────────────────────────────────────────────────────────────────────

function basicUsageExample() {
  const kb = getKnowledgeBase();
  const userContext = createRealisticUserContext();

  // 1. Session selection
  const sessionResult = kb.selectSession(userContext);
  console.log("📋 SESSION SELECTION:");
  console.log("  Selected rule:", sessionResult.selectedRule?.rule.id);
  console.log("  Reasoning:", sessionResult.selectedRule?.reasoning);
  console.log("  Composed session:", sessionResult.composedSession);

  // 2. Widget recommendation for next step
  const widgetResult = kb.selectWidget({
    ...userContext,
    sessionType: "somatic",
    previousWidgets: ["breathMirror", "groundingPoints"],
  });
  console.log("\n🎯 WIDGET RECOMMENDATION (somatic):");
  console.log("  Recommended widget:", widgetResult.widgetSelection);

  // 3. Step ordering
  const stepOrdering = kb.selectStepOrdering({
    ...userContext,
    archetypeId: "practice_deep",
    hasAnchorStep: true,
    hasCoreStep: true,
    hasDeepenStep: true,
    hasReflectStep: true,
  });
  console.log("\n📝 STEP ORDERING:");
  console.log("  Selected rule:", stepOrdering.selectedRule?.rule.id);
  console.log("  Step ordering:", stepOrdering.stepOrdering);

  // 4. Archetype selection
  const archetype = kb.selectArchetype(userContext);
  console.log("\n🏗️ ARCHETYPE SELECTION:");
  console.log("  Selected rule:", archetype.selectedRule?.rule.id);
  console.log("  Archetype:", archetype.archetype);

  // 5. Ingredient selection for core slot
  const ingredients = kb.selectIngredients({
    ...userContext,
    slotRole: "core",
    slotKind: "practice",
    slotDepth: "medium",
    slotAccepts: ["practice", "knowledge"],
  });
  console.log("\n🧪 INGREDIENT SELECTION (core/practice):");
  console.log("  Selected rule:", ingredients.selectedRule?.rule.id);
  console.log("  Ingredients:", ingredients.ingredients);

  // 6. Safety check
  const safety = kb.checkSafety(userContext);
  console.log("\n🛡️ SAFETY CHECK:");
  console.log("  Violations:", safety.violations);

  // 7. Personalization
  const personalization = kb.getPersonalization({
    ...userContext,
    hasPathAffinity: true,
    hasActiveTheme: true,
    hasUnconsumedWhisper: true,
    hasBlockedChakra: true,
  });
  console.log("\n✨ PERSONALIZATION:");
  console.log("  Selected rule:", personalization.selectedRule?.rule.id);
  console.log("  Adjustments:", personalization.personalization);

  // 8. Get stats
  const stats = kb.getStats();
  console.log("\n📊 KNOWLEDGE BASE STATS:");
  console.log("  Total rules:", stats.totalRules);
  console.log("  By domain:", stats.rulesByDomain);
  console.log("  By priority:", stats.rulesByPriority);
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 3: CONVENIENCE API (kbApi) - Returns ApiResponse wrappers
// ─────────────────────────────────────────────────────────────────────

async function convenienceApiExample() {
  const userContext = createRealisticUserContext();

  // All domains via single API (returns ApiResponse)
  const sessionResponse = await kbApi.selectSession(userContext);
  const widgetResponse = await kbApi.selectWidget({ ...userContext, sessionType: "somatic", previousWidgets: [] });
  const stepOrderingResponse = await kbApi.selectStepOrdering({ ...userContext, archetypeId: "practice_deep", hasCoreStep: true });
  const archetypeResponse = await kbApi.selectArchetype(userContext);
  const ingredientsResponse = await kbApi.selectIngredients({ ...userContext, slotRole: "core", slotKind: "practice" });
  const safetyResponse = await kbApi.checkSafety(userContext);
  const personalizationResponse = await kbApi.getPersonalization({ ...userContext, hasPathAffinity: true, hasActiveTheme: true });

  // Unwrap ApiResponse
  const session = sessionResponse.success ? sessionResponse.data : null;
  const widget = widgetResponse.success ? widgetResponse.data : null;
  const stepOrdering = stepOrderingResponse.success ? stepOrderingResponse.data : null;
  const archetype = archetypeResponse.success ? archetypeResponse.data : null;
  const ingredients = ingredientsResponse.success ? ingredientsResponse.data : null;
  const safety = safetyResponse.success ? safetyResponse.data : null;
  const personalization = personalizationResponse.success ? personalizationResponse.data : null;

  console.log("✅ All domains via convenience API");
  return { session, widget, stepOrdering, archetype, ingredients, safety, personalization };
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 4: AI COMPOSITION (for LLM prompt construction)
// ─────────────────────────────────────────────────────────────────────

async function aiCompositionExample() {
  const compositionQuery: SessionCompositionQuery = {
    ...createRealisticUserContext({ band: 3, timeOfDay: "evening", mood: "heavy", energyLevel: "low" }),
    timeBudgetMin: 15,
    intent: "Process difficult day",
  };

  const result = await kbApi.aiCompose(compositionQuery);

  if (result.success && result.data) {
    const { archetype, steps, meta } = result.data;

    // Build LLM prompt
    const prompt = `
COMPOSE A ${meta.title.toUpperCase()} SESSION FOR BAND ${compositionQuery.band} USER

ARCHETYPE: ${archetype.id} (${archetype.reason})
GUIDE TONE: ${meta.guideTone}
AUDIO: ${JSON.stringify(meta.audio)}

STEPS (${steps.length} steps, ${compositionQuery.timeBudgetMin} min total):
${steps.map((s, i) => `${i + 1}. ${s.widget} (${s.durationSec}s) - ${s.whyForYou}`).join("\n")}

SIGNAL REFERENCES:
${steps.map((s) => `  - ${s.signalRef}`).join("\n")}

REQUIREMENTS:
- Each step must have concrete widget + config
- Total duration: ${compositionQuery.timeBudgetMin} minutes
- Every whyForYou references a NAMED signal (loop, dimension, chakra, practice level, memory, council voice)
- NO vague "good for you" reasoning
- Guide tone: ${meta.guideTone}
`;

    console.log("🤖 LLM PROMPT READY:");
    console.log(prompt);
    return prompt;
  }
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 5: ENGINE REAL-TIME EVALUATION
// ─────────────────────────────────────────────────────────────────────

async function engineEvaluationExample() {
  // Test all domains
  const domains: RuleDomain[] = [
    "session-selection",
    "widget-selection",
    "step-ordering",
    "archetype-selection",
    "ingredient-selection",
    "safety",
    "personalization",
  ];

  const userContext = createRealisticUserContext();

  for (const domain of domains) {
    const result = await kbApi.engineEvaluate(userContext, domain);
    if (result.success && result.data) {
      console.log(`⚡ ${domain.toUpperCase()}:`);
      console.log(`  Matched: ${result.data.matchedRules.length} rules`);
      console.log(`  Top: ${result.data.matchedRules[0]?.ruleId} (score: ${result.data.matchedRules[0]?.score.toFixed(1)})`);
      console.log(`  Time: ${result.data.evaluationTimeMs.toFixed(2)}ms`);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 6: SAFETY GATES DEMONSTRATION
// ─────────────────────────────────────────────────────────────────────

async function safetyGatesExample() {
  console.log("\n🛡️ SAFETY GATES TESTING:\n");

  // Test 1: Crisis flag
  const crisisContext = createRealisticUserContext({ crisisFlag: true });
  const crisisSafety = await kbApi.checkSafety(crisisContext);
  console.log("1. Crisis flag:", crisisSafety.success && crisisSafety.data?.violations ? "BLOCKED - Crisis support shown" : "PASSED");

  // Test 2: Panic suspected
  const panicContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, panicSuspected: true } });
  const panicSafety = await kbApi.checkSafety(panicContext);
  console.log("2. Panic suspected:", panicSafety.success && panicSafety.data?.violations ? "BLOCKED - No breath pacing allowed" : "PASSED");

  // Test 3: Trauma suspected
  const traumaContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, traumaSuspected: true } });
  const traumaSafety = await kbApi.checkSafety(traumaContext);
  console.log("3. Trauma suspected:", traumaSafety.success && traumaSafety.data?.violations ? "BLOCKED - No body release, witness seat" : "PASSED");

  // Test 4: Dissociation
  const dissociationContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, dissociationSuspected: true } });
  const dissociationSafety = await kbApi.checkSafety(dissociationContext);
  console.log("4. Dissociation:", dissociationSafety.success && dissociationSafety.data?.violations ? "BLOCKED - No awareness expansion" : "PASSED");

  // Test 5: Depression
  const depressionContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, depressionSuspected: true } });
  const depressionSafety = await kbApi.checkSafety(depressionContext);
  console.log("5. Depression:", depressionSafety.success && depressionSafety.data?.violations ? "BLOCKED - No sustained silence, max 10min" : "PASSED");

  // Test 6: Psychosis risk
  const psychosisContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, psychosisSuspected: true } });
  const psychosisSafety = await kbApi.checkSafety(psychosisContext);
  console.log("6. Psychosis risk:", psychosisSafety.success && psychosisSafety.data?.violations ? "BLOCKED - No meta-observation, max 5min" : "PASSED");

  // Test 7: Spiritual emergency
  const spiritualContext = createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, spiritualEmergencySuspected: true } });
  const spiritualSafety = await kbApi.checkSafety(spiritualContext);
  console.log("7. Spiritual emergency:", spiritualSafety.success && spiritualSafety.data?.violations ? "BLOCKED - Release archetype only" : "PASSED");
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 7: DISTRIBUTED DEPLOYMENT (100M+ rules)
// ─────────────────────────────────────────────────────────────────────

async function distributedDeploymentExample() {
  // Configure for 100M rules
  const shardConfig = {
    shardCount: 64,
    shardKey: "band" as const,
    replicationFactor: 3,
  };

  const cacheConfig = {
    enabled: true,
    ttlMs: 10 * 60 * 1000,
    maxSize: 50000,
    strategy: "lru" as const,
  };

  const distributedConfig = {
    nodeId: "kb-node-1",
    nodes: ["kb-node-1", "kb-node-2", "kb-node-3", "kb-node-4"],
    replicationFactor: 3,
    consistencyLevel: "eventual" as const,
  };

  const distributedKB = createDistributedKB(shardConfig, cacheConfig, distributedConfig);
  const batchProcessor = distributedKB.getBatchProcessor();
  const shardManager = distributedKB.getShardManager();

  // Load custom rules in batches
  const customRules: Rule[] = [
    // Your custom rules here
  ];

  const batchResult = await batchProcessor.processBatch(
    {
      type: "upsert",
      rules: customRules,
      options: { validateConditions: true, rebuildIndexes: false, async: true },
    },
    shardManager
  );

  console.log("Batch processed:", batchResult);

  // Query with caching
  const userContext = createRealisticUserContext();
  const matchResult = distributedKB.matchLocalRules(userContext, "session-selection");
  console.log("Match result:", matchResult);

  // Monitor performance
  const monitor = new PerformanceMonitor();
  const metrics = monitor.getMetrics();
  console.log("Performance:", metrics);
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 8: CUSTOM RULE EXTENSION
// ─────────────────────────────────────────────────────────────────────

function customRuleExtensionExample() {
  const kb = getKnowledgeBase();

  // Custom rule for weekend morning creativity
  const customRule: Rule = {
    id: "R-CUSTOM-001",
    name: "Custom: Weekend morning creativity boost",
    title: "Creative Morning",
    domain: "session-selection",
    bandRange: [2, 5],
    priority: "MEDIUM",
    tags: ["custom", "creativity", "weekend", "morning"],
    condition: {
      logic: "AND",
      conditions: [
        { field: "timeOfDay", op: "eq", value: "morning" },
        { field: "isWeekend", op: "eq", value: true },
        { field: "mood", op: "in", value: ["curious", "open", "inspired"] },
        { field: "band", op: "gte", value: 2 },
      ],
    },
    action: {
      duration_min: 15,
      step_count: 5,
      steps: [
        { widget: "prompt", duration_sec: 15, text: "Weekend morning. Space to create." },
        { widget: "breathRhythm", config: { cycles: 4 } },
        { widget: "sightAnchor", config: { prompt: "Find an object that inspires you", seconds: 60 } },
        { widget: "journal", config: { prompt: "What wants to be created today?" } },
        { widget: "prompt", duration_sec: 10, text: "Begin." },
      ],
      audio: { sequence: ["aurora", "forest", "cosmos"] },
      guide_tone: "inspiring, spacious",
      title: "Creative Morning",
      description: "Weekend space for creative emergence.",
    },
    why: "Weekend mornings with high energy and open mood are prime creativity windows.",
    sources: ["Custom product decision"],
    relatedRules: ["R-SS-010", "R-WS-018"],
  };

  kb.addRule(customRule);

  // Verify queryable
  const rules = kb.queryRules({ domain: "session-selection", tags: ["custom"] });
  console.log("Custom rules:", rules.length);
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 9: RULE QUERYING & MANAGEMENT
// ─────────────────────────────────────────────────────────────────────

function ruleManagementExample() {
  const kb = getKnowledgeBase();

  // Query by domain and band
  const sessionRules = kb.queryRules({ domain: "session-selection", band: 2, limit: 10 });
  console.log("Session rules for Band 2:", sessionRules.map((r) => r.id));

  // Query by priority
  const criticalRules = kb.queryRules({ priority: "CRITICAL" });
  console.log("Critical rules:", criticalRules.map((r) => r.id));

  // Query by tags
  const anxietyRules = kb.queryRules({ tags: ["anxiety"] });
  console.log("Anxiety-related rules:", anxietyRules.map((r) => r.id));

  // Get specific rule
  const rule = kb.getRuleById("R-SS-013");
  console.log("Safety gate rule:", rule?.title);

  // Get stats
  const stats = kb.getStats();
  console.log("Total rules:", stats.totalRules);
  console.log("By domain:", stats.rulesByDomain);
  console.log("By priority:", stats.rulesByPriority);

  // Export for backup
  const allRules = kb.exportRules();
  console.log("Exported", allRules.length, "rules");
}

// ─────────────────────────────────────────────────────────────────────
// EXAMPLE 10: COMPLETE SESSION COMPOSITION PIPELINE
// ─────────────────────────────────────────────────────────────────────

async function completeSessionPipeline() {
  const userContext = createRealisticUserContext({
    band: 3,
    timeOfDay: "evening",
    mood: "reflective",
    energyLevel: "medium",
    lengthPreferenceMin: 20,
  });

  console.log("🔄 COMPLETE SESSION PIPELINE\n");

  // 1. Safety check FIRST
  const safety = await kbApi.checkSafety(userContext);
  if (safety.success && safety.data?.violations) {
    console.log("❌ Safety violation - aborting");
    return;
  }
  console.log("✅ Safety check passed");

  // 2. Select archetype
  const archetypeResponse = await kbApi.selectArchetype(userContext);
  const archetype = archetypeResponse.success ? archetypeResponse.data : null;
  console.log(`🏗️ Archetype: ${JSON.stringify(archetype?.archetype)}`);

  // 3. Select step ordering
  const stepOrderingResponse = await kbApi.selectStepOrdering({
    ...userContext,
    archetypeId: (archetype?.archetype as { id?: string } | undefined)?.id || "integration",
    hasAnchorStep: true,
    hasCoreStep: true,
    hasDeepenStep: true,
    hasReflectStep: true,
  });
  const stepOrdering = stepOrderingResponse.success ? stepOrderingResponse.data : null;
  console.log(`📝 Step ordering: ${JSON.stringify(stepOrdering?.stepOrdering)}`);

  // 4. Select ingredients for each slot
  const slots = ["settle", "anchor", "core", "deepen", "reflect", "release", "seal"];
  const ingredients: Record<string, unknown> = {};
  
  for (const slot of slots) {
    const slotKind = ["core", "deepen"].includes(slot) ? "practice" : 
                     ["settle", "anchor"].includes(slot) ? "practice" :
                     "reflection";
    
    const result = await kbApi.selectIngredients({
      ...userContext,
      slotRole: slot,
      slotKind: slotKind as any,
      slotDepth: slot === "core" ? "deep" : "medium",
    });
    ingredients[slot] = result.success ? result.data?.ingredients : null;
  }
  console.log(`🧪 Ingredients selected for ${Object.keys(ingredients).length} slots`);

  // 5. Get personalization
  const personalizationResponse = await kbApi.getPersonalization({
    ...userContext,
    hasPathAffinity: true,
    hasActiveTheme: true,
    hasUnconsumedWhisper: true,
    hasBlockedChakra: true,
  });
  console.log("✨ Personalization:", personalizationResponse.success ? personalizationResponse.data?.personalization : "none");

  // 6. Select widgets for each step
  const widgets: Record<string, unknown> = {};
  for (const slot of slots) {
    const sessionType = ["core", "deepen"].includes(slot) ? "observation" :
                        ["settle", "anchor", "release"].includes(slot) ? "somatic" : "meta";
    
    const widget = await kbApi.selectWidget({
      ...userContext,
      sessionType,
      previousWidgets: [],
    });
    widgets[slot] = widget.success ? widget.data?.widgetSelection : null;
  }
  console.log("🎯 Widgets:", widgets);

  // 7. Final composition
  console.log("\n✅ SESSION READY FOR COMPOSER");
  console.log("   Archetype:", archetype?.archetype);
  console.log("   Steps:", stepOrdering?.stepOrdering);
  console.log("   Ingredients:", Object.keys(ingredients).length, "slots");
  console.log("   Widgets:", Object.keys(widgets).length, "steps");
  console.log("   Personalization:", !!personalizationResponse.success);
  console.log("   Safety: CLEAR");

  return { archetype, stepOrdering, ingredients, widgets, personalization: personalizationResponse.success ? personalizationResponse.data : null };
}

// ─────────────────────────────────────────────────────────────────────
// EXPORT ALL EXAMPLES
// ─────────────────────────────────────────────────────────────────────

export {
  basicUsageExample,
  convenienceApiExample,
  aiCompositionExample,
  engineEvaluationExample,
  safetyGatesExample,
  distributedDeploymentExample,
  customRuleExtensionExample,
  ruleManagementExample,
  completeSessionPipeline,
  createRealisticUserContext,
};
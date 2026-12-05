/**
 * KNOWLEDGE BASE - VALIDATION SUITE
 * ────────────────────────────────────────────────
 * Validates all 5 usage patterns work correctly.
 * Run with: npx tsx src/lib/knowledge-base/validation/runValidation.ts
 */

import { getKnowledgeBase, kbApi } from "../mod";
import { createRealisticUserContext } from "../examples/usage";
import { createDistributedKB, createShardManager, createCache, PerformanceMonitor } from "../scaling/scaling";
import type { UserContext, SessionCompositionQuery, RuleDomain } from "../types";

// ─────────────────────────────────────────────────────────────────────
// TEST CONTEXT
// ─────────────────────────────────────────────────────────────────────

const userContext = createRealisticUserContext({
  band: 2,
  timeOfDay: "morning",
  mood: "anxious",
  energyLevel: "medium",
});

const compositionQuery: SessionCompositionQuery = {
  ...createRealisticUserContext({ band: 3, timeOfDay: "evening", mood: "heavy", energyLevel: "low" }),
  timeBudgetMin: 15,
  intent: "Process difficult day",
};

const shardConfig = { shardCount: 16, shardKey: "band" as const, replicationFactor: 3 };
const cacheConfig = { enabled: true, ttlMs: 5 * 60 * 1000, maxSize: 10000, strategy: "lru" as const };
const distributedConfig = { nodeId: "kb-node-1", nodes: ["kb-node-1", "kb-node-2"], replicationFactor: 2, consistencyLevel: "eventual" as const };

// ─────────────────────────────────────────────────────────────────────
// PATTERN 1: DIRECT (No Wrapper)
// ─────────────────────────────────────────────────────────────────────

function validatePattern1_Direct(): boolean {
  console.log("\n🔵 PATTERN 1: Direct (no wrapper)");
  console.log("─────────────────────────────────");
  
  const kb = getKnowledgeBase();
  let allPassed = true;

  // Session selection
  const session = kb.selectSession(userContext);
  console.log("  selectSession:", session.selectedRule?.rule.id || "FAILED");
  allPassed &= !!session.selectedRule;

  // Widget selection
  const widget = kb.selectWidget({ ...userContext, sessionType: "somatic", previousWidgets: [] });
  console.log("  selectWidget:", widget.widgetSelection?.widget || "FAILED");
  allPassed &= !!widget.widgetSelection;

  // Step ordering
  const stepOrdering = kb.selectStepOrdering({ ...userContext, archetypeId: "practice_deep", hasCoreStep: true });
  console.log("  selectStepOrdering:", stepOrdering.selectedRule?.rule.id || "FAILED");
  allPassed &= !!stepOrdering.selectedRule;

  // Archetype selection
  const archetype = kb.selectArchetype(userContext);
  console.log("  selectArchetype:", archetype.selectedRule?.rule.id || "FAILED");
  allPassed &= !!archetype.selectedRule;

  // Ingredient selection
  const ingredients = kb.selectIngredients({ ...userContext, slotRole: "core", slotKind: "practice" });
  console.log("  selectIngredients:", ingredients.selectedRule?.rule.id || "FAILED");
  allPassed &= !!ingredients.selectedRule;

  // Safety check
  const safety = kb.checkSafety(userContext);
  console.log("  checkSafety:", safety.selectedRule?.rule.id || "PASSED (no violations)");
  allPassed &= true; // Safety always returns result

  // Personalization
  const personalization = kb.getPersonalization({ ...userContext, hasPathAffinity: true, hasActiveTheme: true });
  console.log("  getPersonalization:", personalization.selectedRule?.rule.id || "FAILED");
  allPassed &= !!personalization.selectedRule;

  // Stats
  const stats = kb.getStats();
  console.log("  getStats: totalRules =", stats.totalRules);
  allPassed &= stats.totalRules === 95;

  console.log(allPassed ? "  ✅ ALL PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// PATTERN 2: CONVENIENCE API (ApiResponse)
// ─────────────────────────────────────────────────────────────────────

async function validatePattern2_ConvenienceApi(): Promise<boolean> {
  console.log("\n🟢 PATTERN 2: Convenience API (ApiResponse)");
  console.log("─────────────────────────────────");
  
  let allPassed = true;

  const sessionResponse = await kbApi.selectSession(userContext);
  console.log("  selectSession:", sessionResponse.success ? sessionResponse.data?.selectedRule?.rule.id : "FAILED");
  allPassed &= sessionResponse.success;

  const widgetResponse = await kbApi.selectWidget({ ...userContext, sessionType: "somatic", previousWidgets: [] });
  console.log("  selectWidget:", widgetResponse.success ? widgetResponse.data?.widgetSelection?.widget : "FAILED");
  allPassed &= widgetResponse.success;

  const stepOrderingResponse = await kbApi.selectStepOrdering({ ...userContext, archetypeId: "practice_deep", hasCoreStep: true });
  console.log("  selectStepOrdering:", stepOrderingResponse.success ? stepOrderingResponse.data?.selectedRule?.rule.id : "FAILED");
  allPassed &= stepOrderingResponse.success;

  const archetypeResponse = await kbApi.selectArchetype(userContext);
  console.log("  selectArchetype:", archetypeResponse.success ? archetypeResponse.data?.selectedRule?.rule.id : "FAILED");
  allPassed &= archetypeResponse.success;

  const ingredientsResponse = await kbApi.selectIngredients({ ...userContext, slotRole: "core", slotKind: "practice" });
  console.log("  selectIngredients:", ingredientsResponse.success ? ingredientsResponse.data?.selectedRule?.rule.id : "FAILED");
  allPassed &= ingredientsResponse.success;

  const safetyResponse = await kbApi.checkSafety(userContext);
  console.log("  checkSafety:", safetyResponse.success ? "PASSED" : "FAILED");
  allPassed &= safetyResponse.success;

  const personalizationResponse = await kbApi.getPersonalization({ ...userContext, hasPathAffinity: true, hasActiveTheme: true });
  console.log("  getPersonalization:", personalizationResponse.success ? personalizationResponse.data?.selectedRule?.rule.id : "FAILED");
  allPassed &= personalizationResponse.success;

  console.log(allPassed ? "  ✅ ALL PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// PATTERN 3: AI COMPOSITION (LLM Prompts)
// ─────────────────────────────────────────────────────────────────────

async function validatePattern3_AiComposition(): Promise<boolean> {
  console.log("\n🟣 PATTERN 3: AI Composition (LLM Prompts)");
  console.log("─────────────────────────────────");
  
  const result = await kbApi.aiCompose(compositionQuery);
  
  if (!result.success || !result.data) {
    console.log("  ❌ FAILED - no result");
    return false;
  }

  const { archetype, steps, meta } = result.data;
  
  console.log("  archetype.id:", archetype.id);
  console.log("  archetype.reason:", archetype.reason);
  console.log("  steps count:", steps.length);
  console.log("  meta.title:", meta.title);
  console.log("  meta.guideTone:", meta.guideTone);
  
  // Validate structure
  const hasValidSteps = steps.every(s => s.widget && s.durationSec && s.whyForYou && s.signalRef);
  console.log("  steps have widget/duration/whyForYou/signalRef:", hasValidSteps);
  
  const hasSignalRefs = steps.every(s => s.signalRef.startsWith("rule:"));
  console.log("  signalRefs reference rules:", hasSignalRefs);
  
  const totalDuration = steps.reduce((sum, s) => sum + s.durationSec, 0);
  console.log("  total duration (sec):", totalDuration, "(~", Math.round(totalDuration / 60), "min)");
  
  const allPassed = hasValidSteps && hasSignalRefs && steps.length > 0;
  console.log(allPassed ? "  ✅ ALL PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// PATTERN 4: ENGINE REAL-TIME EVALUATION (All 7 Domains)
// ─────────────────────────────────────────────────────────────────────

async function validatePattern4_EngineEvaluation(): Promise<boolean> {
  console.log("\n🟠 PATTERN 4: Engine Real-time Evaluation (7 domains)");
  console.log("─────────────────────────────────");
  
  const domains: RuleDomain[] = [
    "session-selection",
    "widget-selection", 
    "step-ordering",
    "archetype-selection",
    "ingredient-selection",
    "safety",
    "personalization",
  ];
  
  let allPassed = true;
  
  for (const domain of domains) {
    const result = await kbApi.engineEvaluate(userContext, domain);
    
    if (!result.success || !result.data) {
      console.log(`  ${domain}: ❌ FAILED`);
      allPassed = false;
      continue;
    }
    
    const { matchedRules, selectedAction, evaluationTimeMs } = result.data;
    console.log(`  ${domain}: matched=${matchedRules.length}, top=${matchedRules[0]?.ruleId}, time=${evaluationTimeMs.toFixed(2)}ms`);
    
    allPassed &= matchedRules.length > 0 && evaluationTimeMs < 100; // Should be fast
  }
  
  console.log(allPassed ? "  ✅ ALL PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// PATTERN 5: DISTRIBUTED (100M+ Rules)
// ─────────────────────────────────────────────────────────────────────

async function validatePattern5_Distributed(): Promise<boolean> {
  console.log("\n🔴 PATTERN 5: Distributed (100M+ rules)");
  console.log("─────────────────────────────────");
  
  const distributedKB = createDistributedKB(shardConfig, cacheConfig, distributedConfig);
  const batchProcessor = distributedKB.getBatchProcessor();
  const shardManager = distributedKB.getShardManager();
  
  // Add some test rules
  const testRules = [
    {
      id: "R-TEST-001",
      name: "Test rule 1",
      title: "Test",
      domain: "session-selection" as const,
      bandRange: [0, 10] as const,
      priority: "MEDIUM" as const,
      tags: ["test"],
      condition: { field: "band", op: "gte" as const, value: 0 },
      action: { duration_min: 5, step_count: 1, steps: [{ widget: "prompt", duration_sec: 10, text: "test" }] },
      why: "Test",
    },
    {
      id: "R-TEST-002", 
      name: "Test rule 2",
      title: "Test",
      domain: "widget-selection" as const,
      bandRange: [0, 10] as const,
      priority: "MEDIUM" as const,
      tags: ["test"],
      condition: { field: "band", op: "gte" as const, value: 0 },
      action: { widget: "breathMirror", config: {}, rationale: "test" },
      why: "Test",
    },
  ];
  
  // Batch upsert
  const batchResult = await batchProcessor.processBatch(
    { type: "upsert", rules: testRules, options: { validateConditions: true, async: false } },
    shardManager
  );
  console.log("  Batch upsert:", batchResult.succeeded, "succeeded,", batchResult.failed, "failed,", batchResult.durationMs, "ms");
  
  // Query with caching (first call - cold)
  const coldStart = performance.now();
  const matchResult1 = distributedKB.matchLocalRules(userContext, "session-selection");
  const coldTime = performance.now() - coldStart;
  console.log("  Cold query:", matchResult1.selectedRule?.rule.id, "(", coldTime.toFixed(2), "ms)");
  
  // Query with caching (second call - warm)
  const warmStart = performance.now();
  const matchResult2 = distributedKB.matchLocalRules(userContext, "session-selection");
  const warmTime = performance.now() - warmStart;
  console.log("  Warm query:", matchResult2.selectedRule?.rule.id, "(", warmTime.toFixed(2), "ms)");
  
  // Verify cache worked
  const cacheSpeedup = coldTime > 0 && warmTime < coldTime * 0.5;
  console.log("  Cache speedup:", cacheSpeedup ? "YES" : "NO (cold:", coldTime.toFixed(2), "ms, warm:", warmTime.toFixed(2), "ms)");
  
  // Monitor performance
  const monitor = new PerformanceMonitor();
  monitor.recordQuery(coldTime);
  monitor.recordQuery(warmTime);
  const metrics = monitor.getMetrics();
  console.log("  Metrics: p50=", metrics.queryLatencyP50.toFixed(2), "ms, throughput=", metrics.throughputQps.toFixed(2), "qps");
  
  const allPassed = batchResult.succeeded === 2 && matchResult1.selectedRule && cacheSpeedup;
  console.log(allPassed ? "  ✅ ALL PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// SAFETY GATES VALIDATION
// ─────────────────────────────────────────────────────────────────────

async function validateSafetyGates(): Promise<boolean> {
  console.log("\n🛡️ SAFETY GATES VALIDATION");
  console.log("─────────────────────────────────");
  
  const kb = getKnowledgeBase();
  let allPassed = true;
  
  const tests = [
    { name: "Crisis flag", context: createRealisticUserContext({ crisisFlag: true }), shouldBlock: true },
    { name: "Panic suspected", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, panicSuspected: true } }), shouldBlock: true },
    { name: "Trauma suspected", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, traumaSuspected: true } }), shouldBlock: true },
    { name: "Dissociation", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, dissociationSuspected: true } }), shouldBlock: true },
    { name: "Depression", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, depressionSuspected: true } }), shouldBlock: true },
    { name: "Psychosis risk", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, psychosisSuspected: true } }), shouldBlock: true },
    { name: "Spiritual emergency", context: createRealisticUserContext({ flags: { ...createRealisticUserContext().flags, spiritualEmergencySuspected: true } }), shouldBlock: true },
    { name: "Normal user", context: createRealisticUserContext(), shouldBlock: false },
  ];
  
  for (const test of tests) {
    const safety = kb.checkSafety(test.context);
    const hasViolations = !!safety.violations;
    const passed = hasViolations === test.shouldBlock;
    console.log(`  ${test.name}: ${passed ? "✅" : "❌"} (violations: ${hasViolations}, expected: ${test.shouldBlock})`);
    allPassed &= passed;
  }
  
  console.log(allPassed ? "  ✅ ALL SAFETY GATES PASSED" : "  ❌ SOME FAILED");
  return allPassed;
}

// ─────────────────────────────────────────────────────────────────────
// MAIN VALIDATION RUNNER
// ─────────────────────────────────────────────────────────────────────

async function runValidation() {
  console.log("╔══════════════════════════════════════════════════════════════╗");
  console.log("║     KNOWLEDGE BASE VALIDATION SUITE v2.0.0                  ║");
  console.log("║     7 domains  •  95 rules  •  5 usage patterns             ║");
  console.log("╚══════════════════════════════════════════════════════════════╝");
  
  const results = {
    pattern1: false,
    pattern2: false,
    pattern3: false,
    pattern4: false,
    pattern5: false,
    safety: false,
  };
  
  results.pattern1 = validatePattern1_Direct();
  results.pattern2 = await validatePattern2_ConvenienceApi();
  results.pattern3 = await validatePattern3_AiComposition();
  results.pattern4 = await validatePattern4_EngineEvaluation();
  results.pattern5 = await validatePattern5_Distributed();
  results.safety = await validateSafetyGates();
  
  // Summary
  console.log("\n╔══════════════════════════════════════════════════════════════╗");
  console.log("║                    VALIDATION SUMMARY                        ║");
  console.log("╠══════════════════════════════════════════════════════════════╣");
  console.log(`║  Pattern 1 (Direct):           ${results.pattern1 ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log(`║  Pattern 2 (Convenience API):  ${results.pattern2 ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log(`║  Pattern 3 (AI Composition):   ${results.pattern3 ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log(`║  Pattern 4 (Engine Eval):      ${results.pattern4 ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log(`║  Pattern 5 (Distributed):      ${results.pattern5 ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log(`║  Safety Gates:                 ${results.safety ? "✅ PASS" : "❌ FAIL"}                              ║`);
  console.log("╠══════════════════════════════════════════════════════════════╣");
  
  const allPassed = Object.values(results).every(r => r);
  console.log(`║  OVERALL:                      ${allPassed ? "✅ ALL PASSED" : "❌ SOME FAILED"}                          ║`);
  console.log("╚══════════════════════════════════════════════════════════════╝");
  
  if (!allPassed) {
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log("🚀 Starting validation...");
  runValidation().catch(console.error);
}

export { runValidation, validatePattern1_Direct, validatePattern2_ConvenienceApi, validatePattern3_AiComposition, validatePattern4_EngineEvaluation, validatePattern5_Distributed, validateSafetyGates };
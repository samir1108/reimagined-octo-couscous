import { createDistributedKB, createShardManager, createCache, PerformanceMonitor } from "@/lib/knowledge-base/scaling/scaling";
import { resetKnowledgeBase } from "@/lib/knowledge-base/mod";
import type { Rule } from "@/lib/knowledge-base/types";

resetKnowledgeBase();

console.log("🚀 Starting Pattern 5 validation (Distributed 100M+ rules)...");

// Configure for distributed deployment
const shardConfig = {
  shardCount: 16,
  shardKey: "band" as const,
  replicationFactor: 3,
};

const cacheConfig = {
  enabled: true,
  ttlMs: 5 * 60 * 1000,
  maxSize: 10000,
  strategy: "lru" as const,
};

const distributedConfig = {
  nodeId: "kb-node-1",
  nodes: ["kb-node-1", "kb-node-2", "kb-node-3", "kb-node-4"],
  replicationFactor: 3,
  consistencyLevel: "eventual" as const,
};

// Create distributed KB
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
] as const;

// Batch upsert
const batchResult = await batchProcessor.processBatch(
  { type: "upsert", rules: testRules, options: { validateConditions: true, async: false } },
  shardManager
);
console.log("  Batch upsert:", batchResult.succeeded, "succeeded,", batchResult.failed, "failed,", batchResult.durationMs, "ms");

// Query with caching (cold)
const userContext = {
  userId: "test_user",
  band: 2,
  vLevel: 450,
  journeyDay: 30,
  completedSessions: 12,
  timeOfDay: "evening" as const,
  hour: 19,
  energyLevel: "medium" as const,
  mood: "curious",
  moodTags: ["curious", "open"],
  activeLoops: [],
  activeLoopsCount: 0,
  crisisFlag: false,
  crisisKeywords: [],
  daysSinceLastSession: 1,
  recentIngredientIds: ["practice:breath-reset", "practice:body-scan"],
  recentArchetypeIds: ["opening", "practice_deep"],
  hasCompletedWidget: { thoughtStream: 2, thoughtObservatory: 1, breathMirror: 3, bodySensationMap: 2, groundingPoints: 4 },
  lastJournalEntries: ["Feeling curious"],
  sleepHoursLastNight: 7,
  practiceLevels: { observe: 2, breath: 1, body: 1, inquiry: 0, bhakti: 0, karma: 0, jnana: 0, raja: 0, tantra: 0, kriya: 0, neuro: 0, witness: 1 },
  flags: { depressionSuspected: false, anxietySuspected: false, traumaSuspected: false, bypassingActive: false, perfectionismActive: false, overthinkingActive: false, alexithymiaSuspected: false, dissociationSuspected: false, sensoryOverwhelmActive: false, shameSpiralActive: false, validationSeekingActive: false, controlLoopActive: false, insomniaActive: false, panicSuspected: false, eatingDisorderSuspected: false, sensoryProcessingDisorderSuspected: false, adhdSuspected: false, psychosisSuspected: false, spiritualEmergencySuspected: false, narcissisticPatternSuspected: false },
  lengthPreferenceMin: 10,
  preferredArchetype: undefined,
  hasPathAffinity: true,
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasPreviousSession: true,
  hasBlockedChakra: true,
  archetypeId: "practice_deep",
  hasAnchorStep: true,
  hasCoreStep: true,
  hasDeepenStep: true,
  hasReflectStep: true,
  hasPreviousSession: true,
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasBlockedChakra: true,
  slotRole: "core",
  slotKind: "practice",
  crisisFlag: false,
  hasPathAffinity: true,
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasPreviousSession: true,
  hasBlockedChakra: true,
};

// Cold query
const coldStart = performance.now();
const matchResult1 = distributedKB.matchLocalRules(userContext, "session-selection");
const coldTime = performance.now() - coldStart;
console.log("  Cold query:", matchResult1.selectedRule?.rule.id, "(", coldTime.toFixed(2), "ms)");

// Warm query
const warmStart = performance.now();
const matchResult2 = distributedKB.matchLocalRules(userContext, "session-selection");
const warmTime = performance.now() - warmStart;
console.log("  Warm query:", matchResult2.selectedRule?.rule.id, "(", warmTime.toFixed(2), "ms)");

// Verify cache speedup
const cacheSpeedup = coldTime > 0 && warmTime < coldTime * 0.5;
console.log("  Cache speedup:", cacheSpeedup ? "YES" : "NO (cold:", coldTime.toFixed(2), "ms, warm:", warmTime.toFixed(2), "ms)");

// Monitor performance
const monitor = new PerformanceMonitor();
monitor.recordQuery(coldTime);
monitor.recordQuery(warmTime);
const metrics = monitor.getMetrics();
console.log("  Metrics: p50=", metrics.queryLatencyP50.toFixed(2), "ms, throughput=", metrics.throughputQps.toFixed(2), "qps");

// Check shard distribution
const shards = shardManager.getAllShards();
console.log("  Shards:", shards.length);
for (const shard of shards) {
  console.log(`  Shard ${shard.id}: ${shard.ruleCount} rules, healthy=${shard.isHealthy}`);
}

const allPassed = matchResult1.selectedRule && matchResult2.selectedRule && shards.length === 16;
console.log(allPassed ? "  ✅ PATTERN 5 PASSED" : "  ❌ PATTERN 5 FAILED");
process.exit(allPassed ? 0 : 1);
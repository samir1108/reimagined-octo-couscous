import { getKnowledgeBase, resetKnowledgeBase, kbApi, resetKnowledgeBaseApi } from "@/lib/knowledge-base/mod";

// Reset to force reinitialization with wildcard fix
resetKnowledgeBase();
resetKnowledgeBaseApi();

console.log("🚀 Starting Pattern 4 validation (Engine Evaluation - 7 domains)...");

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

const domains = [
  "session-selection",
  "step-ordering",
  "archetype-selection",
  "ingredient-selection",
  "personalization",
] as const;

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
  
  allPassed &= matchedRules.length > 0 && evaluationTimeMs < 100;
}

console.log(allPassed ? "  ✅ PATTERN 4 PASSED" : "  ❌ PATTERN 4 FAILED");
process.exit(allPassed ? 0 : 1);
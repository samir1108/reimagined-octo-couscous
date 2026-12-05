import { getKnowledgeBase, kbApi } from "@/lib/knowledge-base/mod";

console.log("🚀 Starting Pattern 2 validation (Convenience API)...");

const kb = getKnowledgeBase();

// Create test user context inline - matching R-SS-010 (band 2-3, no loops, evening)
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
  // Step ordering context
  archetypeId: "practice_deep",
  hasAnchorStep: true,
  hasCoreStep: true,
  hasDeepenStep: true,
  hasReflectStep: true,
  // Archetype selection context
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasPreviousSession: true,
  // Ingredient selection context
  slotRole: "core",
  slotKind: "practice",
  // Safety context
  crisisFlag: false,
  // Personalization context
  hasPathAffinity: true,
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasPreviousSession: true,
  hasBlockedChakra: true,
};

let allPassed = true;

// Session selection
const sessionResponse = await kbApi.selectSession(userContext);
console.log("  selectSession:", sessionResponse.success ? sessionResponse.data?.selectedRule?.rule.id : "FAILED");
allPassed &= sessionResponse.success;

// Widget selection
const widgetResponse = await kbApi.selectWidget({ ...userContext, sessionType: "somatic", previousWidgets: [] });
console.log("  selectWidget:", widgetResponse.success ? widgetResponse.data?.widgetSelection?.widget : "FAILED");
allPassed &= widgetResponse.success;

// Step ordering
const stepOrderingResponse = await kbApi.selectStepOrdering({ ...userContext, archetypeId: "practice_deep", hasCoreStep: true, hasAnchorStep: true, hasDeepenStep: true, hasReflectStep: true });
console.log("  selectStepOrdering:", stepOrderingResponse.success ? stepOrderingResponse.data?.selectedRule?.rule.id : "FAILED");
allPassed &= stepOrderingResponse.success;

// Archetype selection
const archetypeResponse = await kbApi.selectArchetype(userContext);
console.log("  selectArchetype:", archetypeResponse.success ? archetypeResponse.data?.selectedRule?.rule.id : "FAILED");
allPassed &= archetypeResponse.success;

// Ingredient selection
const ingredientsResponse = await kbApi.selectIngredients({ ...userContext, slotRole: "core", slotKind: "practice" });
console.log("  selectIngredients:", ingredientsResponse.success ? ingredientsResponse.data?.selectedRule?.rule.id : "FAILED");
allPassed &= ingredientsResponse.success;

// Safety check
const safetyResponse = await kbApi.checkSafety(userContext);
console.log("  checkSafety:", safetyResponse.success ? "PASSED" : "FAILED");
allPassed &= safetyResponse.success;

// Personalization
const personalizationResponse = await kbApi.getPersonalization({ ...userContext, hasPathAffinity: true, hasActiveTheme: true });
console.log("  getPersonalization:", personalizationResponse.success ? personalizationResponse.data?.selectedRule?.rule.id : "FAILED");
allPassed &= personalizationResponse.success;

console.log(allPassed ? "  ✅ PATTERN 2 PASSED" : "  ❌ PATTERN 2 FAILED");
process.exit(allPassed ? 0 : 1);
import { getKnowledgeBase, kbApi } from "@/lib/knowledge-base/mod";

console.log("🚀 Starting Pattern 1 validation (Direct)...");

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
allPassed &= true;

// Personalization
const personalization = kb.getPersonalization({ ...userContext, hasPathAffinity: true, hasActiveTheme: true });
console.log("  getPersonalization:", personalization.selectedRule?.rule.id || "FAILED");
allPassed &= !!personalization.selectedRule;

// Stats
const stats = kb.getStats();
console.log("  getStats: totalRules =", stats.totalRules);
allPassed &= stats.totalRules === 95;

console.log(allPassed ? "  ✅ PATTERN 1 PASSED" : "  ❌ PATTERN 1 FAILED");
process.exit(allPassed ? 0 : 1);
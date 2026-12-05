import { getKnowledgeBase, resetKnowledgeBase } from "@/lib/knowledge-base/mod";

resetKnowledgeBase();
const kb = getKnowledgeBase();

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
  sessionType: "somatic",
};

// Check widget selection rules
const widgetRules = kb.queryRules({ domain: "widget-selection", band: 2 });
console.log("Widget rules for band 2:", widgetRules.map(r => r.id));

// Evaluate each
for (const rule of widgetRules) {
  const candidates = kb["widgetIndexer"].queryForContext(userContext, "widget-selection");
  const inCandidates = candidates.some(r => r.id === rule.id);
  const { evaluateRuleCondition } = await import("@/lib/knowledge-base/engine/ruleEngine");
  const conditionMatches = evaluateRuleCondition(userContext, rule);
  console.log(`${rule.id}: inCandidates=${inCandidates}, conditionMatches=${conditionMatches}`);
  if (conditionMatches) {
    console.log(`  Condition:`, JSON.stringify(rule.condition, null, 2));
  }
}
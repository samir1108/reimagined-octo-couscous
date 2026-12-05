import { getKnowledgeBase } from "@/lib/knowledge-base/mod";
import { matchRules } from "@/lib/knowledge-base/engine/ruleEngine";

const kb = getKnowledgeBase();
kb["initialize"]();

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
};

// Get all session rules
const sessionRules = kb.queryRules({ domain: "session-selection", band: 2 });
console.log("All session rules for band 2:", sessionRules.map(r => r.id));

// Evaluate each rule's condition
for (const rule of sessionRules) {
  const matches = kb["sessionIndexer"].queryForContext(userContext, "session-selection");
  const inCandidates = matches.some(r => r.id === rule.id);
  
  // Manually evaluate condition
  const { evaluateRuleCondition } = await import("@/lib/knowledge-base/engine/ruleEngine");
  const conditionMatches = evaluateRuleCondition(userContext, rule);
  
  console.log(`${rule.id}: inCandidates=${inCandidates}, conditionMatches=${conditionMatches}`);
}

// Now test matchRules with all rules
const result = matchRules(sessionRules, userContext, "session-selection");
console.log("\nMatch result:", result.matches.map(m => `${m.rule.id} (${m.score.toFixed(1)})`));
console.log("Selected:", result.selectedRule?.rule.id);
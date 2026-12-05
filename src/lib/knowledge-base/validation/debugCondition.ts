import { getKnowledgeBase, evaluateRuleCondition } from "@/lib/knowledge-base/mod";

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

// Get the R-SS-010 rule
const rule = kb["sessionIndexer"].getRuleById("R-SS-010");
console.log("Rule:", rule?.id);
console.log("Condition:", JSON.stringify(rule?.condition, null, 2));

// Test condition evaluation manually
if (rule) {
  const result = evaluateRuleCondition(userContext, rule);
  console.log("Condition evaluation result:", result);
  
  // Test each sub-condition
  const cond = rule.condition;
  if ("logic" in cond) {
    for (const subCond of cond.conditions) {
      const field = "field" in subCond ? subCond.field : "GROUP";
      console.log(`  Sub-condition ${field}:`, evaluateRuleCondition(userContext, subCond as any));
    }
  }
}

// Now test matchRules
const { matchRules } = await import("@/lib/knowledge-base/engine/ruleEngine");
const candidates = kb["sessionIndexer"].queryForContext(userContext, "session-selection");
console.log("Candidates:", candidates.map(r => r.id));

const result = matchRules(candidates, userContext, "session-selection");
console.log("Match result:", result.matches.map(m => `${m.rule.id} (${m.score.toFixed(1)})`));
console.log("Selected:", result.selectedRule?.rule.id);
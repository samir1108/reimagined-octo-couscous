import { getKnowledgeBase } from "@/lib/knowledge-base/mod";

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
};

// Test step ordering
const stepOrdering = kb.selectStepOrdering({ 
  ...userContext, 
  archetypeId: "practice_deep", 
  hasCoreStep: true 
});
console.log("Step ordering:", stepOrdering.selectedRule?.rule.id || "FAILED");
console.log("Matches:", stepOrdering.matches.map(m => `${m.rule.id} (${m.score.toFixed(1)})`));

// Test archetype selection
const archetype = kb.selectArchetype(userContext);
console.log("Archetype:", archetype.selectedRule?.rule.id || "FAILED");
console.log("Matches:", archetype.matches.map(m => `${m.rule.id} (${m.score.toFixed(1)})`));

// Check step ordering index
const soIndexer = kb["stepOrderingIndexer"]["index"];
console.log("\nStep ordering index:");
console.log("  byId:", soIndexer.byId.size);
console.log("  byDomain:", soIndexer.byDomain.size);
console.log("  byBand:", soIndexer.byBand.size);

// Check archetype selection index
const asIndexer = kb["archetypeSelectionIndexer"]["index"];
console.log("\nArchetype selection index:");
console.log("  byId:", asIndexer.byId.size);
console.log("  byDomain:", asIndexer.byDomain.size);
console.log("  byBand:", asIndexer.byBand.size);
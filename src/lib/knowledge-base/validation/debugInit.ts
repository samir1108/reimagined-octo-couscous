import { getKnowledgeBase } from "@/lib/knowledge-base/mod";

const kb = getKnowledgeBase();

// Force initialization and check
console.log("Before ensureInitialized:");
console.log("  initialized:", kb["initialized"]);
console.log("  sessionIndexer:", kb["sessionIndexer"]);

// Manually call initialize
kb["initialize"]();

console.log("After initialize:");
console.log("  initialized:", kb["initialized"]);
console.log("  sessionIndexer.byId.size:", kb["sessionIndexer"]["index"].byId.size);
console.log("  sessionIndexer.byDomain:", kb["sessionIndexer"]["index"].byDomain.size);
console.log("  sessionIndexer.byBand:", kb["sessionIndexer"]["index"].byBand.size);
console.log("  sessionIndexer.byMood:", kb["sessionIndexer"]["index"].byMood.size);
console.log("  sessionIndexer.byTimeOfDay:", kb["sessionIndexer"]["index"].byTimeOfDay.size);
console.log("  sessionIndexer.byEnergy:", kb["sessionIndexer"]["index"].byEnergy.size);

// Try selectSession again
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

const session = kb.selectSession(userContext);
console.log("Selected:", session.selectedRule?.rule.id);
console.log("Matches:", session.matches.length);
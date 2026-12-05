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

// Check index state
const indexer = kb["sessionIndexer"];
console.log("Mood index keys:", Array.from(indexer["index"].byMood.keys()));
console.log("TimeOfDay index keys:", Array.from(indexer["index"].byTimeOfDay.keys()));
console.log("Energy index keys:", Array.from(indexer["index"].byEnergy.keys()));

// Check what's in mood index for "curious"
const curiousIds = indexer["index"].byMood.get("curious");
console.log("Mood 'curious' IDs:", curiousIds ? Array.from(curiousIds) : "NOT FOUND");

// Check what's in timeOfDay index for "evening"
const eveningIds = indexer["index"].byTimeOfDay.get("evening");
console.log("TimeOfDay 'evening' IDs:", eveningIds ? Array.from(eveningIds) : "NOT FOUND");

// Check what's in energy index for "medium"
const mediumIds = indexer["index"].byEnergy.get("medium");
console.log("Energy 'medium' IDs:", mediumIds ? Array.from(mediumIds) : "NOT FOUND");

// Check band index for 2
const band2Ids = indexer["index"].byBand.get(2);
console.log("Band 2 IDs:", band2Ids ? Array.from(band2Ids) : "NOT FOUND");

// Check domain index
const sessionIds = indexer["index"].byDomain.get("session-selection");
console.log("Session-selection IDs:", sessionIds ? Array.from(sessionIds) : "NOT FOUND");
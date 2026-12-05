import { getKnowledgeBase } from "@/lib/knowledge-base/mod";

const kb = getKnowledgeBase();

const userContext = {
  userId: "test_user",
  band: 2,
  vLevel: 450,
  journeyDay: 30,
  completedSessions: 12,
  timeOfDay: "morning" as const,
  hour: 8,
  energyLevel: "medium" as const,
  mood: "anxious",
  moodTags: ["anxious", "tense"],
  activeLoops: ["anxiety", "control"],
  activeLoopsCount: 2,
  crisisFlag: false,
  crisisKeywords: [],
  daysSinceLastSession: 1,
  recentIngredientIds: ["practice:breath-reset", "practice:body-scan"],
  recentArchetypeIds: ["opening", "practice_deep"],
  hasCompletedWidget: { thoughtStream: 2, thoughtObservatory: 1, breathMirror: 3, bodySensationMap: 2, groundingPoints: 4 },
  lastJournalEntries: ["Feeling anxious"],
  sleepHoursLastNight: 5,
  practiceLevels: { observe: 2, breath: 1, body: 1, inquiry: 0, bhakti: 0, karma: 0, jnana: 0, raja: 0, tantra: 0, kriya: 0, neuro: 0, witness: 1 },
  flags: { depressionSuspected: false, anxietySuspected: true, traumaSuspected: false, bypassingActive: false, perfectionismActive: false, overthinkingActive: false, alexithymiaSuspected: false, dissociationSuspected: false, sensoryOverwhelmActive: false, shameSpiralActive: false, validationSeekingActive: false, controlLoopActive: true, insomniaActive: false, panicSuspected: false, eatingDisorderSuspected: false, sensoryProcessingDisorderSuspected: false, adhdSuspected: false, psychosisSuspected: false, spiritualEmergencySuspected: false, narcissisticPatternSuspected: false },
  lengthPreferenceMin: 10,
  preferredArchetype: undefined,
  hasPathAffinity: true,
  hasActiveTheme: true,
  hasUnconsumedWhisper: true,
  hasPreviousSession: true,
  hasBlockedChakra: true,
};

// Debug: check what rules match
const sessionRules = kb.queryRules({ domain: "session-selection", band: 2 });
console.log("Session rules for band 2:", sessionRules.map(r => r.id));

// Check each rule's condition
for (const rule of sessionRules) {
  const matches = kb["sessionIndexer"].queryForContext(userContext, "session-selection");
  console.log(`Rule ${rule.id}:`, matches.some(m => m.rule.id === rule.id) ? "MATCHES" : "no match");
}

const session = kb.selectSession(userContext);
console.log("Selected:", session.selectedRule?.rule.id);
console.log("Matches:", session.matches.length);
for (const m of session.matches) {
  console.log(`  ${m.rule.id}: score=${m.score.toFixed(1)}, reasoning=${m.reasoning}`);
}
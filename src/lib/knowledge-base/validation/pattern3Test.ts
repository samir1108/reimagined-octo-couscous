import { kbApi } from "@/lib/knowledge-base/mod";

console.log("🚀 Starting Pattern 3 validation (AI Composition)...");

const compositionQuery = {
  userId: "test_user",
  band: 3,
  vLevel: 720,
  journeyDay: 90,
  completedSessions: 45,
  timeOfDay: "evening" as const,
  hour: 19,
  energyLevel: "low" as const,
  mood: "heavy",
  moodTags: ["heavy", "sad"],
  activeLoops: [],
  activeLoopsCount: 0,
  crisisFlag: false,
  crisisKeywords: [],
  daysSinceLastSession: 0,
  recentIngredientIds: ["practice:body-somatic", "k:nothing-to-fix"],
  recentArchetypeIds: ["integration", "release"],
  hasCompletedWidget: { emotionWheel: 5, emotionBodyMap: 5, thoughtObservatory: 8, observerDistance: 2 },
  lastJournalEntries: ["Difficult day at work", "Felt overwhelmed"],
  sleepHoursLastNight: 7,
  practiceLevels: { observe: 3, emotion: 2, body: 2, awareness: 1 },
  flags: { depressionSuspected: false, anxietySuspected: false, traumaSuspected: false, bypassingActive: false, perfectionismActive: false, overthinkingActive: false, alexithymiaSuspected: false, dissociationSuspected: false, sensoryOverwhelmActive: false, shameSpiralActive: false, validationSeekingActive: false, controlLoopActive: false, insomniaActive: false, panicSuspected: false, eatingDisorderSuspected: false, sensoryProcessingDisorderSuspected: false, adhdSuspected: false, psychosisSuspected: false, spiritualEmergencySuspected: false, narcissisticPatternSuspected: false },
  lengthPreferenceMin: 15,
  timeBudgetMin: 15,
  intent: "Process difficult day",
};

const result = await kbApi.aiCompose(compositionQuery);

if (!result.success || !result.data) {
  console.log("  ❌ FAILED - no result");
  process.exit(1);
}

const { archetype, steps, meta } = result.data;

console.log("  archetype.id:", archetype.id);
console.log("  archetype.reason:", archetype.reason);
console.log("  steps count:", steps.length);
console.log("  meta.title:", meta.title);
console.log("  meta.guideTone:", meta.guideTone);

const hasValidSteps = steps.every(s => s.widget && s.durationSec && s.whyForYou && s.signalRef);
console.log("  steps have widget/duration/whyForYou/signalRef:", hasValidSteps);

const hasSignalRefs = steps.every(s => s.signalRef.startsWith("rule:"));
console.log("  signalRefs reference rules:", hasSignalRefs);

const totalDuration = steps.reduce((sum, s) => sum + s.durationSec, 0);
console.log("  total duration (sec):", totalDuration, "(~", Math.round(totalDuration / 60), "min)");

const allPassed = hasValidSteps && hasSignalRefs && steps.length > 0;
console.log(allPassed ? "  ✅ PATTERN 3 PASSED" : "  ❌ PATTERN 3 FAILED");
process.exit(allPassed ? 0 : 1);
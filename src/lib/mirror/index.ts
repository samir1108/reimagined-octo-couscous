/**
 * index.ts — assemble the Human Intelligence Mirror.
 *
 * One pure function, one input shape, one model. The UI never derives a metric
 * on its own; it renders this model. That keeps every claim explainable and
 * testable, and it means the Mirror can be recomputed or cached at will.
 */
import { buildVLevel } from "./vlevel";
import { buildCapacities, extremes } from "./capacities";
import { buildLoopPatterns } from "./loops";
import {
  activityFacts,
  buildArchetypes,
  buildBeliefs,
  buildEmotions,
  buildInsights,
  buildInnerWorld,
  buildNextSteps,
  buildRelationships,
} from "./insights";
import { buildJourney } from "./timeline";
import {
  buildChakras,
  buildMindReading,
  buildPurposeReading,
  buildShadowReading,
  buildSomaticReading,
} from "./psyche";
import type { MirrorInput, MirrorModel } from "./types";
import { clamp01 } from "./types";

export * from "./types";
export { buildVLevel, V_BANDS } from "./vlevel";
export { buildCapacities, CAPACITY_DEFS } from "./capacities";
export { buildLoopPatterns, loopName } from "./loops";
export { buildJourney } from "./timeline";
export {
  buildChakras,
  buildMindReading,
  buildPurposeReading,
  buildShadowReading,
  buildSomaticReading,
  CHAKRA_DEFS,
  CHITTA_VRITTI,
} from "./psyche";
export {
  buildInsights,
  buildInnerWorld,
  buildArchetypes,
  buildBeliefs,
  buildEmotions,
  buildRelationships,
  buildNextSteps,
  activityFacts,
} from "./insights";

function earliestDate(values: Array<unknown>): string | null {
  let earliest: number | null = null;
  for (const value of values) {
    if (!value) continue;
    const t = new Date(value as any).getTime();
    if (Number.isFinite(t) && (earliest === null || t < earliest)) earliest = t;
  }
  return earliest === null ? null : new Date(earliest).toISOString();
}

export function buildMirror(input: MirrorInput): MirrorModel {
  const now = input.now ?? new Date();
  const sessions = input.sessions || [];
  const journals = input.journals || [];
  const tasks = input.tasks || [];
  const obsTask = input.obsTask || [];
  const reflections = input.reflections || [];
  const loopsRaw = input.loops || [];
  const profile = input.profile || {};

  const vlevel = buildVLevel({
    profile,
    plan: input.plan,
    history: input.vLevelHistory,
    sessions,
    journals,
    now,
  });

  const capacities = buildCapacities({
    profile,
    psycheData: input.psycheData,
    sessions,
    journals,
  });
  const { top: topCapacity, weakest: weakestCapacity } = extremes(capacities);

  const patterns = buildLoopPatterns({
    loops: loopsRaw,
    samskaras: input.samskaras,
    loopSeverity: input.loopSeverity,
  });

  const ctx = {
    profile,
    plan: input.plan,
    sessions,
    journals,
    tasks,
    obsTask,
    reflections,
    loops: patterns,
    capacities,
    vlevel,
    psycheData: input.psycheData,
    now,
  };

  const facts = activityFacts(ctx);
  const { changing, all } = buildInsights(ctx);
  const innerWorld = buildInnerWorld(ctx, facts);
  const journey = buildJourney({ sessions, journals, tasks, reflections, now });
  const archetypes = buildArchetypes(input.psycheData, profile);
  const beliefs = buildBeliefs(input.psycheData);
  const emotions = buildEmotions(input.psycheData);
  const relationships = buildRelationships(input.psycheData);
  const mind = buildMindReading(profile, input.psycheData, profile.dimension_bands || input.plan?.dimensionBands);
  const purpose = buildPurposeReading(input.psycheData);
  const shadow = buildShadowReading(input.psycheData);
  const somatic = buildSomaticReading(input.psycheData);
  const chakras = buildChakras(profile, input.plan);
  const nextSteps = buildNextSteps(input.plan, changing);

  const observations = sessions.length + journals.length + reflections.length + tasks.length;
  const earliest = earliestDate([
    ...sessions.map((s) => s.session_date || s.created_at),
    ...journals.map((j) => j.created_at),
    ...(input.vLevelHistory || []).map((v) => v.created_at),
  ]);
  const spanDays = earliest
    ? Math.max(0, Math.round((now.getTime() - new Date(earliest).getTime()) / 86_400_000))
    : 0;

  const pillars = [
    Boolean(profile?.overall_band || input.plan?.band),
    sessions.length > 0,
    journals.length > 0,
    loopsRaw.length > 0,
    Boolean(input.psycheData),
    reflections.length > 0 || tasks.length > 0,
  ];
  const completeness = Math.round(
    clamp01(pillars.filter(Boolean).length / pillars.length) * 100,
  ) / 100;

  let headline: string;
  if (observations === 0 && !profile?.overall_band && !input.plan?.band) {
    headline = "Your Mirror is still quiet. One sitting and one honest line is enough to begin.";
  } else if (vlevel.change.meaningful && vlevel.change.direction === "rising") {
    headline = `You are at Band ${vlevel.band} — ${vlevel.bandName}, and the recent readings are quietly rising.`;
  } else if (vlevel.change.meaningful && vlevel.change.direction === "falling") {
    headline = `You are at Band ${vlevel.band} — ${vlevel.bandName}, and the recent readings have dipped.`;
  } else if (changing[0]) {
    headline = changing[0].statement;
  } else {
    headline = `You are at Band ${vlevel.band} — ${vlevel.bandName}.`;
  }

  return {
    asOf: now.toISOString(),
    coverage: {
      observations,
      sessions: sessions.length,
      journals: journals.length,
      spanDays,
      completeness,
    },
    headline,
    vlevel,
    capacities,
    topCapacity,
    weakestCapacity,
    changing,
    allInsights: all,
    patterns,
    innerWorld,
    journey,
    archetypes,
    beliefs,
    emotions,
    relationships,
    mind,
    purpose,
    shadow,
    somatic,
    chakras,
    nextSteps,
  };
}

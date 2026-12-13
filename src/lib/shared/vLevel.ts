// ============================================================
// CLIENT-SIDE V-LEVEL CALCULATOR — Re-exports unified logic
// ============================================================
// This is a thin wrapper that provides the same API as the original
// vLevelCalculator.ts but uses the unified formulas from the shared module.
// The actual implementation lives in supabase/functions/_shared/vLevel.ts
// and should be kept in sync. For now, we duplicate the logic here
// to avoid build complexity with cross-workspace imports.

import type { DimensionId, BandId, MicroLevel, VLevel, SpeedProfileType } from '@/types/consciousness';
import { PRIMARY_DIMENSIONS, INTEGRATION_DIMENSIONS, CALIBRATION } from '@/types/consciousness';

// Re-export types for backward compatibility
export type { DimensionId, BandId, MicroLevel, VLevel, SpeedProfileType };

export { CALIBRATION } from '@/types/consciousness';

// Local copy of constants (kept in sync with _shared/vLevel.ts)
const DIMENSION_MAX_BY_DAY: Array<{ minDays: number; maxBand: number }> = [
  { minDays: 0, maxBand: 1.5 },
  { minDays: 7, maxBand: 2.5 },
  { minDays: 14, maxBand: 3.5 },
  { minDays: 30, maxBand: 4.5 },
  { minDays: 60, maxBand: 5.5 },
  { minDays: 90, maxBand: 6.5 },
  { minDays: 180, maxBand: 7.0 },
  { minDays: 365, maxBand: 7.5 },
  { minDays: 730, maxBand: 8.0 },
];

export function getDimensionCap(journeyDay: number, isCalibrationPeriod: boolean): number {
  if (isCalibrationPeriod) return 3.5;
  let cap = 1.5;
  for (const tier of DIMENSION_MAX_BY_DAY) {
    if (journeyDay >= tier.minDays) cap = tier.maxBand;
  }
  return cap;
}

// Band definitions with vocabulary for language adaptation
const BANDS = [
  { id: 0, name: 'THE SLEEPER', icon: '🌑', vocab: ['focus', 'energy', 'clarity', 'habits', 'patterns'], avoid: ['consciousness', 'witness', 'ego', 'awakening'] },
  { id: 1, name: 'THE QUESTIONER', icon: '🌒', vocab: ['curiosity', 'explore', 'notice', 'interesting', 'discover'], avoid: ['levels', 'progress', 'bands'] },
  { id: 2, name: 'THE OBSERVER', icon: '🌓', vocab: ['watch', 'observe', 'space', 'distance'], avoid: ['advanced spiritual terms'] },
  { id: 3, name: 'THE ALCHEMIST', icon: '🌔', vocab: ['transform', 'pattern', 'mirror', 'teacher', 'shadow'], avoid: ['enlightenment', 'transcendence'] },
  { id: 4, name: 'THE NAVIGATOR', icon: '🌕', vocab: ['choose', 'respond', 'space', 'freedom', 'conscious'], avoid: ['clinical terms'] },
  { id: 5, name: 'THE ARCHITECT', icon: '🌌', vocab: ['create', 'align', 'inner knowing', 'architect'], avoid: ['external authority'] },
  { id: 6, name: 'THE CHANNEL', icon: '🌈', vocab: ['flow', 'surrender', 'channel', 'grace'], avoid: ['effort', 'striving'] },
  { id: 7, name: 'THE RISHI', icon: '✦', vocab: ['silence', 'space', 'being'], avoid: ['everything'] },
  { id: 8, name: 'THE JAGADGURU', icon: '✦', vocab: ['compassion', 'service', 'unity'], avoid: ['everything'] },
  { id: 9, name: 'THE AVATAR', icon: '✦', vocab: ['presence', 'cosmic'], avoid: ['everything'] },
  { id: 10, name: 'THE ABSOLUTE', icon: '✦', vocab: ['silence', 'oneness'], avoid: ['everything'] },
] as const;

export function getBandInfo(band: number) {
  const clampedBand = Math.min(10, Math.max(0, Math.floor(band)));
  return BANDS[clampedBand];
}

export function computeWitnessQuality(profile: {
  witness_gap?: number;
  witness_stability?: number;
  witness_depth?: number;
}): number {
  const gap = profile.witness_gap || 0;
  const stability = profile.witness_stability || 0;
  const depth = profile.witness_depth || 0;
  return 0.4 * gap + 0.35 * stability + 0.25 * depth;
}

export function computeLoopPenalty(loopSeverity: Record<string, 'none' | 'active' | 'acute'> | undefined): number {
  if (!loopSeverity) return 1.0;
  const acuteCount = Object.values(loopSeverity).filter(s => s === 'acute').length;
  const activeCount = Object.values(loopSeverity).filter(s => s === 'active').length;
  return Math.max(0.50, 1.0 - (0.05 * acuteCount) - (0.02 * activeCount));
}

export function computeIntegrationScoreV2(profile: {
  v_level_baseline?: number;
  v_level_peak?: number;
  journey_day?: number;
  total_sessions?: number;
  regression?: { dark_night_count?: number; baseline_highest?: number };
  dimension_bands?: Record<string, number>;
}, vLevelCurrent: number): number {
  const baseline = profile.v_level_baseline || 0;
  const peak = profile.v_level_peak || 0;
  const journeyDay = profile.journey_day || 1;
  const regression = profile.regression || {};
  const darkNightCount = regression.dark_night_count || 0;
  const totalSessions = profile.total_sessions || 0;

  const peakProximity = peak > 0
    ? Math.max(0, 1 - ((peak - baseline) / Math.max(peak, 0.01)))
    : 0;

  const testingDepth = Math.min(1, darkNightCount > 0
    ? (regression.baseline_highest || 0) > baseline * 0.8
      ? 0.8 + (darkNightCount * 0.05)
      : 0.4
    : Math.min(0.3, journeyDay / 100)
  );

  const expectedSessions = Math.max(1, journeyDay * 0.5);
  const consistencyRatio = Math.min(1, totalSessions / expectedSessions);

  const dims = profile.dimension_bands || {};
  // Either stored key: `spirit` is canonical, `awareness` is what onboarding and
  // the orchestrator write. Reading one of them zeroes a dimension and the
  // balance term silently collapses.
  const dimVals = [
    dims.thought || 0,
    dims.emotion || 0,
    dims.body || 0,
    dims.spirit || dims.awareness || 0,
  ];
  const dimMax = Math.max(...dimVals);
  const dimMin = Math.min(...dimVals);
  const balanceScore = dimMax > 0 ? dimMin / dimMax : 0;

  const integration = 0.30 * peakProximity
    + 0.25 * testingDepth
    + 0.25 * consistencyRatio
    + 0.20 * balanceScore;

  return parseFloat(Math.max(0, Math.min(1, integration)).toFixed(3));
}

export function applyTimeDecay(dimensionBands: Record<string, number>, lastSessionAt: string | undefined): Record<string, number> {
  if (!lastSessionAt) return dimensionBands;

  const daysSince = Math.floor((Date.now() - new Date(lastSessionAt).getTime()) / (1000 * 60 * 60 * 24));
  if (daysSince <= 1) return dimensionBands;

  const decayRate = 0.01 * Math.min(daysSince, 50);
  const decayed: Record<string, number> = { ...dimensionBands };
  for (const dim of PRIMARY_DIMENSIONS) {
    decayed[dim] = Math.max(0, (decayed[dim] || 0) - decayRate);
  }
  return decayed;
}

/**
 * Hold a value to the calibration band for the whole calibration window.
 *
 * The window is inclusive of its final day: a reader on day 30 of a 30-day
 * window is still calibrating and still capped, and the cap lifts from day 31.
 * Reading the boundary the other way silently drops a reader's band mid-sitting.
 */
export function applyCalibrationCap(value: number, journeyDay: number): number {
  const insideWindow = journeyDay > 0 && journeyDay <= CALIBRATION.durationDays;
  return insideWindow ? Math.min(value, CALIBRATION.maxBandDuringCalibration) : value;
}

/**
 * Calculate V-Level — Unified Canonical Formula
 * Matches supabase/functions/_shared/vLevel.ts exactly
 */
export function calculateVLevel(
  dimensionScoresInput: Record<string, number>,
  profile: {
    dimension_bands?: Record<string, number>;
    witness_gap?: number;
    witness_stability?: number;
    witness_depth?: number;
    loop_severity?: Record<string, 'none' | 'active' | 'acute'>;
    integration_score?: number;
    v_level_baseline?: number;
    v_level_peak?: number;
    journey_day?: number;
    total_sessions?: number;
    regression?: { dark_night_count?: number; baseline_highest?: number };
    last_session_at?: string;
  }
): VLevel {
  const dims = applyTimeDecay(dimensionScoresInput, profile.last_session_at);

  const isCalibrationPeriod = (profile.journey_day || 1) <= CALIBRATION.durationDays;
  const dimCap = getDimensionCap(profile.journey_day || 1, isCalibrationPeriod);

  // Cap every primary dimension, whichever key the profile stored it under.
  for (const dim of PRIMARY_DIMENSIONS) {
    if (dims[dim] !== undefined) {
      dims[dim] = Math.min(dims[dim]!, dimCap);
    }
  }
  const spiritAlias = dims.awareness;
  if (spiritAlias !== undefined && dims.spirit === undefined) {
    dims.spirit = Math.min(spiritAlias, dimCap);
  }

  const vals = [
    dims.thought || 0,
    dims.emotion || 0,
    dims.body || 0,
    // `spirit` is the canonical id but the stored key has been observed as
    // `awareness`; read either. Reading only the canonical key collapsed a
    // fully developed reader to V-Level 0.7 because the fourth primary
    // dimension was always zero.
    dims.spirit || dims.awareness || 0,
  ];

  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);

  const epsilon = 0.01;
  const safeVals = vals.map(v => v + epsilon);
  const geometricMean = Math.pow(safeVals.reduce((a, b) => a * b, 1), 0.25) - epsilon;

  const harmonicMean = vals.every(v => v > 0)
    ? 4 / vals.reduce((sum, v) => sum + (1 / Math.max(0.01, v)), 0)
    : 0;

  const blendedScore = 0.40 * Math.max(0, geometricMean)
    + 0.30 * harmonicMean
    + 0.20 * minVal
    + 0.10 * maxVal;

  const witnessQuality = computeWitnessQuality(profile);
  const witnessModifier = 0.70 + (0.30 * witnessQuality);

  const loopPenalty = computeLoopPenalty(profile.loop_severity);

  const integrationScore = computeIntegrationScoreV2(profile, 0);
  const integrationBonus = 1.0 + (0.10 * integrationScore);

  const vLevel = blendedScore * witnessModifier * loopPenalty * integrationBonus;
  const clampedValue = Math.max(0, Math.min(8.0, parseFloat(vLevel.toFixed(2))));

  const finalValue = applyCalibrationCap(clampedValue, profile.journey_day || 1);

  const value = Math.round(finalValue * 10) / 10;
  const band = Math.floor(value) as BandId;

  const fractional = value - band;
  let microLevel: MicroLevel;
  if (fractional < 0.3) microLevel = 'entering';
  else if (fractional < 0.7) microLevel = 'deepening';
  else microLevel = 'mastery';

  return {
    value,
    band,
    microLevel,
    dimensionScores: dims as Record<DimensionId, number>,
    calculatedAt: new Date().toISOString(),
    witnessQuality,
    loopPenalty,
    integrationScore,
  };
}

/**
 * Detect speed profile from session history
 */
export function detectSpeedProfile(
  sessionsPerLevel: number[],
  averageQuality: number
): SpeedProfileType {
  const avgSessions = sessionsPerLevel.length > 0
    ? sessionsPerLevel.reduce((a, b) => a + b, 0) / sessionsPerLevel.length
    : 10;

  if (avgSessions <= 7 && averageQuality >= 0.7) return 'fast';
  if (avgSessions >= 15) return 'deep';
  return 'steady';
}

/**
 * Determine if user should level up in a practice
 */
export function shouldLevelUp(
  recentQuality: number,
  consistency: number,
  sessionsAtLevel: number
): { shouldLevel: boolean; canSkip: boolean; track: string } {
  if (recentQuality >= 0.8 && consistency >= 5 && sessionsAtLevel >= 5) {
    return { shouldLevel: true, canSkip: true, track: 'fast' };
  }
  if (recentQuality >= 0.6 && consistency >= 3 && sessionsAtLevel >= 8) {
    return { shouldLevel: true, canSkip: false, track: 'normal' };
  }
  if (recentQuality >= 0.4 && consistency >= 1 && sessionsAtLevel >= 15) {
    return { shouldLevel: true, canSkip: false, track: 'slow' };
  }
  return { shouldLevel: false, canSkip: false, track: 'struggling' };
}

/**
 * Check for spiritual bypassing (skill > state by 2+)
 */
export function checkBypassingRisk(
  skillLevel: number,
  stateBand: number
): { isBypassing: boolean; gap: number; recommendation: string } {
  const gap = skillLevel - stateBand;
  if (gap >= 2) {
    return {
      isBypassing: true,
      gap,
      recommendation: 'Assign grounding practice (body awareness, emotion tracking)',
    };
  }
  return { isBypassing: false, gap, recommendation: '' };
}

/**
 * Calculate regression-aware sessions needed to return to a level
 */
export function sessionsToReturn(
  previousSessionsAtLevel: number,
  returnQuality: number
): number {
  if (returnQuality >= 0.7) return 3;
  return Math.max(3, Math.floor(previousSessionsAtLevel * 0.4));
}

/**
 * Get warm-up adjustment after a gap
 */
export function getWarmUpAdjustment(daysSinceLastSession: number): {
  levelDrop: number;
  message: string;
  restoresAfterSessions: number;
} {
  if (daysSinceLastSession <= 3) {
    return { levelDrop: 0, message: '', restoresAfterSessions: 0 };
  }
  return {
    levelDrop: 0.5,
    message: 'Welcome back. We\'ll ease in gently today.',
    restoresAfterSessions: 1,
  };
}
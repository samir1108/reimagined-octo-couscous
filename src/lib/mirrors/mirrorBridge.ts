/**
 * MIRROR HISTORY BRIDGE — the read side of the mirror → engine loop.
 *
 * `mirrorCalibration` turns readings into engine inputs; this module fetches
 * the readings and feeds them through it. One implementation is shared by the
 * hook, the orchestrator and the session composer so every engine sees the
 * same picture.
 */

import { supabase } from '@/lib/supabase';
import { MIRROR_BY_SLUG } from '@/data/mirrors/registry';
import { getBank } from '@/data/mirrors/registry';
import type { MirrorBank, MirrorTier } from '@/data/mirrors/types';
import type { DimensionId } from '@/types/consciousness';
import { DIMENSIONS } from '@/types/consciousness';
import type { PracticeId } from '@/types/practices';
import type { MirrorBand, MirrorHistoryEntry } from './adaptiveEngine';
import {
  aggregateCalibration,
  calibrationConfidence,
  type EngineCalibration,
} from './mirrorCalibration';

export interface MirrorReadingRecord {
  mirror_number: number;
  mirror_slug: string;
  sub_scores: Record<string, number> | null;
  confidence: number | null;
  band: string | null;
  tags: string[] | null;
  updated_at: string;
  score?: number | null;
  reading_note?: string | null;
}

export interface MirrorReadingWrite {
  mirrorNumber: number;
  slug: string;
  title: string;
  module: string;
  /** Headline score, 0..100 — the primary sub-score. */
  score: number;
  confidence: number;
  band: MirrorBand;
  /** Per-dimension percentages, 0..100. */
  subScores: Record<string, number>;
  tags: string[];
  tier: MirrorTier;
  prunedCount: number;
  evidence: string;
  readingNote: string;
  dayZero: boolean;
  source: 'user_mirror' | 'elder_onboarding' | 'engine_inferred';
}

const VALID_BANDS: readonly MirrorBand[] = ['preliminary', 'inferred', 'read', 'locked'];

/**
 * `mirror_readings` has columns that are not in the generated Supabase types.
 * This narrows the client to exactly the shape used here.
 */
export function mirrorReadingsTable() {
  return supabase.from('mirror_readings' as never) as unknown as {
    select(columns: string): {
      eq(column: string, value: string): {
        in(column: string, values: readonly string[]): {
          order(column: string, opts: { ascending: boolean }): {
            then<R>(
              onfulfilled: (value: { data: R[] | null; error: unknown }) => R,
            ): Promise<R>;
          };
        };
      };
    };
    upsert(
      values: Record<string, unknown>,
      opts: { onConflict: string },
    ): Promise<{ error: unknown }>;
  };
}

export function derivePrimary(slug: string, subScores: Record<string, number>): string {
  const entries = Object.entries(subScores).filter(([, v]) => Number.isFinite(v));
  if (entries.length === 0) {
    return getBank(slug)?.resultTypes[0]?.id ?? slug;
  }
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

export function toHistoryEntry(row: MirrorReadingRecord): MirrorHistoryEntry {
  const subScores = row.sub_scores ?? {};
  return {
    slug: row.mirror_slug,
    mirrorNumber: row.mirror_number,
    completedAt: row.updated_at,
    primaryId: derivePrimary(row.mirror_slug, subScores),
    percentages: subScores,
    confidence: Number(row.confidence ?? 0),
    band: (VALID_BANDS as readonly string[]).includes(row.band ?? '')
      ? (row.band as MirrorBand)
      : 'preliminary',
    tags: row.tags ?? [],
  };
}

/** Fetch the user's mirror history shaped for the adaptive engine. */
export async function loadMirrorHistory(userId?: string): Promise<MirrorHistoryEntry[]> {
  let uid = userId;
  if (!uid) {
    const { data: { user } } = await supabase.auth.getUser();
    uid = user?.id;
  }
  if (!uid) return [];

  const { data, error } = await mirrorReadingsTable()
    .select('mirror_number,mirror_slug,sub_scores,confidence,band,tags,updated_at')
    .eq('user_id', uid)
    .in('band', ['preliminary', 'inferred', 'read'])
    .order('mirror_number', { ascending: true });

  if (error) throw error;
  return ((data as MirrorReadingRecord[] | null) ?? []).map(toHistoryEntry);
}

/** Fetch and fold the whole mirror history into engine inputs. */
export async function loadMirrorCalibration(
  userId?: string,
  banks: Map<string, MirrorBank> = MIRROR_BY_SLUG,
): Promise<EngineCalibration> {
  const history = await loadMirrorHistory(userId);
  return aggregateCalibration(history, banks);
}

// ─── Applying calibration to engine state ───

/**
 * Apply the aggregated mirror dimension signals to a band map. Mirrors can
 * move a dimension up or down a fraction of a band, never outside its bounds.
 */
export function applyCalibrationToDimensionBands(
  bands: Record<string, number>,
  calibration: EngineCalibration,
): Record<string, number> {
  if (!calibration.dimensionSignals.length) return bands;
  const next = { ...bands };
  for (const signal of calibration.dimensionSignals) {
    const maxBand = DIMENSIONS.find((d) => d.id === signal.dimension)?.maxBand ?? 7;
    const current = Number(next[signal.dimension] ?? 0);
    next[signal.dimension] = Math.max(
      0,
      Math.min(maxBand, Math.round((current + signal.delta) * 1000) / 1000),
    );
  }
  return next;
}

/** Mirror practice-level nudges layered on top of the user's stored levels. */
export function mergePracticeLevels(
  levels: Record<string, number>,
  calibration: EngineCalibration,
): Record<string, number> {
  const next = { ...levels };
  for (const [id, nudge] of Object.entries(calibration.practiceLevels)) {
    if (!nudge) continue;
    next[id] = Math.round(((next[id] ?? 0) + nudge) * 10) / 10;
  }
  return next;
}

export function mergePracticeBias(
  calibration: EngineCalibration | null,
): Partial<Record<PracticeId, number>> {
  return calibration?.practiceBias ?? {};
}

export interface MirrorSignalSummary {
  count: number;
  confidence: number;
  tags: string[];
  practiceBias: Partial<Record<PracticeId, number>>;
  practiceLevels: Partial<Record<PracticeId, number>>;
  domainStress: Array<{ domain: string; practiceId: PracticeId }>;
  dimensionSignals: Array<{ dimension: DimensionId; delta: number }>;
}

/** Compact, JSON-safe summary handed to the server composer. */
export function toMirrorSignalSummary(
  history: MirrorHistoryEntry[],
  calibration: EngineCalibration,
): MirrorSignalSummary {
  return {
    count: history.length,
    confidence: calibrationConfidence(calibration.totalWeight),
    tags: calibration.tags.slice(0, 12),
    practiceBias: calibration.practiceBias,
    practiceLevels: calibration.practiceLevels,
    domainStress: calibration.domainStress,
    dimensionSignals: calibration.dimensionSignals,
  };
}

/** One call for engines that just need the serialisable mirror summary. */
export async function loadMirrorSignalSummary(
  userId?: string,
): Promise<MirrorSignalSummary | null> {
  const history = await loadMirrorHistory(userId);
  if (history.length === 0) return null;
  const calibration = aggregateCalibration(history, MIRROR_BY_SLUG);
  return toMirrorSignalSummary(history, calibration);
}

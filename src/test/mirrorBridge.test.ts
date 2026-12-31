import { describe, it, expect } from 'vitest';
import { MIRROR_BY_SLUG } from '@/data/mirrors/registry';
import { aggregateCalibration } from '@/lib/mirrors/mirrorCalibration';
import {
  applyCalibrationToDimensionBands,
  derivePrimary,
  mergePracticeLevels,
  toHistoryEntry,
  toMirrorSignalSummary,
  type MirrorReadingRecord,
} from '@/lib/mirrors/mirrorBridge';
import type { MirrorHistoryEntry } from '@/lib/mirrors/adaptiveEngine';

const row: MirrorReadingRecord = {
  mirror_number: 14,
  mirror_slug: 'nervous-system-tone',
  sub_scores: { fight: 70, flight: 20, freeze: 10, 'tend-befriend': 0 },
  confidence: 0.8,
  band: 'read',
  tags: ['braced'],
  updated_at: '2026-12-30T00:00:00.000Z',
};

const entry: MirrorHistoryEntry = toHistoryEntry(row);

describe('mirror bridge', () => {
  it('derives the primary result from the sub-scores', () => {
    expect(derivePrimary(row.mirror_slug, row.sub_scores!)).toBe('fight');
  });

  it('folds a completed reading into engine calibration', () => {
    const cal = aggregateCalibration([entry], MIRROR_BY_SLUG);
    expect(cal.totalWeight).toBeGreaterThan(0);
    expect(cal.practiceBias.body).toBeGreaterThan(0);
    expect(cal.practiceLevels.body).toBeGreaterThan(0);
    expect(cal.dimensionSignals.some((s) => s.dimension === 'action' && s.delta > 0)).toBe(true);
    expect(cal.tags).toContain('braced');
  });

  it('applies dimension signals without leaving the band bounds', () => {
    const cal = aggregateCalibration([entry], MIRROR_BY_SLUG);
    const bands = applyCalibrationToDimensionBands(
      { thought: 0, emotion: 0, body: 0, action: 0, connection: 0, spirit: 0 },
      cal,
    );
    expect(bands.action).toBeGreaterThan(0);
    expect(bands.action).toBeLessThanOrEqual(7);
  });

  it('layers practice levels over the stored levels', () => {
    const cal = aggregateCalibration([entry], MIRROR_BY_SLUG);
    const merged = mergePracticeLevels({ body: 2 }, cal);
    expect(merged.body).toBeGreaterThan(2);
  });

  it('serialises a compact summary for the composer', () => {
    const cal = aggregateCalibration([entry], MIRROR_BY_SLUG);
    const summary = toMirrorSignalSummary([entry], cal);
    expect(summary.count).toBe(1);
    expect(summary.tags.length).toBeGreaterThan(0);
    expect(JSON.parse(JSON.stringify(summary))).toEqual(summary);
  });
});

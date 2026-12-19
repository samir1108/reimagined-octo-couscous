/**
 * humanModel.ts — the Living Human Model over the 100 Human Dimensions.
 *
 * computeHumanModel(twin) reads every one of the 100 dimensions through the
 * shared Level Engine and returns the model: 100 readings, the per-group
 * summary, and how many dimensions the Twin can actually support today.
 *
 * It is a lens, not a verdict: levels are estimates from the reader's own
 * evidence, null under the evidence floor, and never a clinical measure.
 */

import type { Twin } from "@/lib/intelligence/twin";
import {
  DIMENSION_GROUPS,
  HUMAN_DIMENSIONS,
  getDimension,
  type DimensionGroupId,
  type HumanDimension,
} from "./dimensions";
import { readDimension, type DimensionReading } from "./levelEngine";

export const HUMAN_MODEL_NOTE =
  "A lens built from your own evidence — levels are developmental estimates, not a clinical measure.";

export interface HumanModelGroupSummary {
  id: DimensionGroupId;
  label: string;
  from: number;
  to: number;
  total: number;
  /** Dimensions in this group that have an informed level. */
  measured: number;
  /** Mean level across the measured dimensions, or null. */
  averageLevel: number | null;
}

export interface HumanModel {
  generatedAt: string;
  total: number;
  measured: number;
  readings: DimensionReading[];
  byGroup: HumanModelGroupSummary[];
  note: string;
}

function summarizeGroup(
  group: (typeof DIMENSION_GROUPS)[number],
  readings: DimensionReading[],
): HumanModelGroupSummary {
  const inGroup = readings.filter((r) => r.group === group.id);
  const withLevel = inGroup.filter((r) => typeof r.level === "number");
  const averageLevel =
    withLevel.length > 0
      ? withLevel.reduce((sum, r) => sum + (r.level as number), 0) / withLevel.length
      : null;
  return {
    id: group.id,
    label: group.label,
    from: group.from,
    to: group.to,
    total: inGroup.length,
    measured: withLevel.length,
    averageLevel,
  };
}

/** Build the whole Living Human Model from a Twin (or an empty model). */
export function computeHumanModel(
  twin: Twin | null | undefined,
  at: string = new Date().toISOString(),
): HumanModel {
  const readings = HUMAN_DIMENSIONS.map((dimension) => readDimension(dimension, twin, at));
  return {
    generatedAt: at,
    total: HUMAN_DIMENSIONS.length,
    measured: readings.filter((r) => typeof r.level === "number").length,
    readings,
    byGroup: DIMENSION_GROUPS.map((group) => summarizeGroup(group, readings)),
    note: HUMAN_MODEL_NOTE,
  };
}

/** Read one dimension by key (e.g. "observation") or ordinal id. */
export function readDimensionByKey(
  twin: Twin | null | undefined,
  keyOrId: string | number,
  at: string = new Date().toISOString(),
): DimensionReading | undefined {
  const dimension: HumanDimension | undefined = getDimension(keyOrId);
  if (!dimension) return undefined;
  return readDimension(dimension, twin, at);
}

/** Dimensions that the Twin can currently speak to (level is not null). */
export function measuredReadings(model: HumanModel): DimensionReading[] {
  return model.readings.filter((r) => typeof r.level === "number");
}

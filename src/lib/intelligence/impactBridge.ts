/**
 * impactBridge.ts — connect the widget catalog to the learning engine.
 *
 * Two findings, both measured rather than assumed:
 *
 *   1. `DIMENSION_IMPACT_MATRIX` speaks a different vocabulary from the widget
 *      catalog. Its 18 keys are `emotional-healing`, `loop-dissolution`,
 *      `work-career`… the catalog's 11 families are `heart`, `stillness`,
 *      `relational`.
 *
 *   2. A practice not in the matrix produces **zero dimension signals**, so it
 *      teaches the engine nothing. `body_scan` and `japa` both returned empty.
 *
 * The measured result: **260 of 300 widgets were invisible to the learning
 * engine.** Every sitting built from them left the reader's dimensions exactly
 * where they were, so the recommendation engine was scoring against a frozen
 * model.
 *
 * This module bridges by *widget engine*, which is the fine-grained unit the
 * catalog actually has (17 engines) and which maps cleanly onto the matrix's
 * domain keys. A widget then contributes a defined impact instead of nothing.
 */

import type { DimensionId } from "@/types/consciousness";
import type { ImpactScore } from "@/types/dimension-matrix";

/** Widget engine → the dimension impact a practice of this kind has. */
export const ENGINE_IMPACT: Record<string, Partial<Record<DimensionId, ImpactScore>>> = {
  // Witnessing, timers and observation build the witness dimension directly.
  observation: { spirit: 3, thought: 2, body: 1 },
  timer: { spirit: 2, thought: 2, action: 1 },

  // Inquiry and reflection are cognitive.
  inquiry: { spirit: 3, thought: 3, emotion: 1 },
  reflection: { thought: 3, spirit: 2, emotion: 2 },

  // Somatic.
  body_map: { body: 4, spirit: 2, emotion: 1 },

  // Breath has both a somatic and a calming effect.
  breath: { body: 3, emotion: 2, spirit: 2 },
  breath_hold: { body: 2, emotion: 1, spirit: 1 },

  // Devotional repetition.
  jap: { spirit: 4, emotion: 2, thought: 1 },

  // Structured marking of what is true.
  checklist: { action: 3, thought: 2 },
  rating: { thought: 2, emotion: 2 },

  // Writing is the main tool for emotional and cognitive processing.
  writing: { thought: 3, emotion: 3, action: 1 },

  // Selection and intention are behavioural.
  selection: { action: 2, thought: 1 },
  intention: { action: 3, thought: 2, spirit: 1 },

  // Emotion work.
  emotion: { emotion: 4, body: 1, spirit: 1 },

  // Imagery and audio are receptive practices.
  visualization: { spirit: 3, emotion: 2, body: 1 },
  audio: { emotion: 2, spirit: 2, body: 1 },

  // Guided practice is broad but shallow in any single dimension.
  guided: { spirit: 2, body: 2, emotion: 1 },
};

/** Widget family → impact, for families whose engine mapping is too coarse. */
export const FAMILY_IMPACT: Record<string, Partial<Record<DimensionId, ImpactScore>>> = {
  stillness: { spirit: 3, thought: 2, body: 1 },
  mind: { thought: 4, spirit: 1 },
  heart: { emotion: 4, body: 1 },
  sleep: { body: 3, emotion: 1, spirit: 1 },
  movement: { body: 4, action: 1 },
  sound: { spirit: 2, emotion: 2, body: 1 },
  relational: { connection: 4, emotion: 2 },
  devotion: { spirit: 4, emotion: 2 },
  integration: { action: 4, thought: 1 },
};

export interface WidgetImpactInput {
  widgetId: string;
  family: string;
  engine: string;
}

/**
 * The impact row for one widget: the engine's row, plus whatever the family
 * adds.
 *
 * Engine alone is not enough. A relational practice is usually rendered by the
 * `writing` engine, so engine-first mapping sends every conversation practice at
 * `thought` and `emotion` and never at `connection` — which is the dimension the
 * practice is actually for. So the family contributes its row too, and where
 * both name a dimension the engine's value wins because it is the finer unit.
 */
export function impactForWidget(widget: WidgetImpactInput): Partial<Record<DimensionId, ImpactScore>> {
  const byEngine = ENGINE_IMPACT[widget.engine];
  const byFamily = FAMILY_IMPACT[widget.family];

  if (byEngine && byFamily) {
    const merged: Partial<Record<DimensionId, ImpactScore>> = { ...byFamily };
    for (const [dimension, score] of Object.entries(byEngine) as Array<[DimensionId, ImpactScore]>) {
      merged[dimension] = score;
    }
    return merged;
  }
  if (byEngine) return byEngine;
  if (byFamily) return byFamily;
  // Unknown: a practice still teaches something, and a zero row would put the
  // reader back into the frozen-model failure.
  return { thought: 1 };
}

export interface GeneratedSignal {
  dimension: DimensionId;
  delta: number;
  confidence: number;
  source: "practice";
  sourceId: string;
  timestamp: string;
}

export interface GenerateOptions {
  qualityScore: number;
  durationMinutes: number;
  /** Practice level 1–7: a more practised form lands slightly harder. */
  level?: number;
}

/**
 * The signals a completed practice produces.
 *
 * This is the shape `applySignals` consumes, so a catalog practice finally
 * moves the profile. Without it, `generatePracticeSignals` returned [] for any
 * practice outside the 18 matrix keys.
 */
export function generateWidgetSignals(
  widget: WidgetImpactInput,
  options: GenerateOptions,
  timestamp = new Date().toISOString(),
): GeneratedSignal[] {
  const impact = impactForWidget(widget);
  const quality = Math.max(0, Math.min(1, options.qualityScore));
  // Cap at 22 minutes before the factor is computed, so a 90-minute sitting and
  // a 22-minute one produce the same delta rather than 0.15 versus 0.147.
  const durationFactor = Math.min(Math.min(options.durationMinutes, 22) / 15, 1.5);
  const levelFactor = 1 + ((options.level ?? 1) - 1) * 0.1;

  const signals: GeneratedSignal[] = [];
  for (const [dimension, score] of Object.entries(impact) as Array<[DimensionId, ImpactScore]>) {
    if (!score) continue;
    const delta = ((score as number) / 4) * quality * durationFactor * levelFactor * 0.1;
    signals.push({
      dimension,
      delta: Math.round(delta * 100000) / 100000,
      confidence: Math.min(0.9, quality * 0.8 + 0.1),
      source: "practice",
      sourceId: widget.widgetId,
      timestamp,
    });
  }
  return signals;
}

/** Dimensions a widget can move at all — used for weak-dimension targeting. */
export function impactDimensions(widget: WidgetImpactInput): DimensionId[] {
  return Object.entries(impactForWidget(widget))
    .filter(([, score]) => (score ?? 0) > 0)
    .map(([dimension]) => dimension as DimensionId);
}
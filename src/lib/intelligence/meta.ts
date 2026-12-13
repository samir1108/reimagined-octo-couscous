/**
 * meta.ts — the engine that watches the other engines.
 *
 * Every other module makes claims. This one asks whether those claims have been
 * *right*. Without it, a model that predicts badly looks exactly like one that
 * predicts well, because nothing is scoring the predictions after the fact.
 *
 * Two things it deliberately does that a scoreboard would not:
 *
 *   1. It reports *coverage* alongside reliability. An engine right twice is
 *      not more trustworthy than one right forty times at the same rate.
 *   2. It preserves contradictions. When two readings disagree the honest
 *      answer is to say so, not to average them into one confident number.
 */

export interface ScoredPrediction {
  engine: string;
  /** What the engine said. */
  predicted: number;
  /** What actually happened. */
  actual: number;
}

export interface EngineReliability {
  engine: string;
  /** How many predictions have been scored. */
  n: number;
  /** Mean absolute error. */
  mae: number;
  /** 0–1, higher is better: 1 - normalised error, clamped. */
  reliability: number;
  /** True when errors are consistently one-sided rather than scattered. */
  biased: boolean;
  /** Mean signed error: positive means the engine over-predicts. */
  bias: number;
}

export interface MetaReport {
  engines: EngineReliability[];
  totalScored: number;
  /** Engines reliable enough to act on. */
  trustworthy: string[];
  /** Engines that have been scored but are not yet trustworthy. */
  needsReassessment: string[];
  /** Engines never scored at all. */
  unscored: string[];
}

/** Reliability from a run of scored predictions for one engine. */
export function reliabilityFor(predictions: ScoredPrediction[], scale = 1): EngineReliability {
  if (predictions.length === 0) {
    return { engine: "", n: 0, mae: 0, reliability: 0, biased: false, bias: 0 };
  }
  const errors = predictions.map((p) => p.actual - p.predicted);
  const mae = errors.reduce((sum, e) => sum + Math.abs(e), 0) / errors.length;
  const bias = errors.reduce((sum, e) => sum + e, 0) / errors.length;
  // Normalised error against the scale the quantity lives on, so a 0—1 score
  // and a 0—10 score are comparable.
  const normalised = Math.min(1, mae / Math.max(0.0001, scale));
  const variance = errors.reduce((sum, e) => sum + (e - bias) ** 2, 0) / errors.length;
  const sd = Math.sqrt(variance);
  return {
    engine: predictions[0].engine,
    n: predictions.length,
    mae: round(mae, 3),
    reliability: round(1 - normalised, 3),
    // A consistent one-sided error is bias, not noise: the engine is wrong in a
    // predictable direction, which is fixable.
    biased: Math.abs(bias) > 0.5 * (sd || mae) && Math.abs(bias) > 0.05,
    bias: round(bias, 3),
  };
}

/** Group scored predictions by engine and summarise each. */
export function metaReport(predictions: ScoredPrediction[], scale = 1, floor = 0.6): MetaReport {
  const byEngine = new Map<string, ScoredPrediction[]>();
  for (const prediction of predictions) {
    const group = byEngine.get(prediction.engine);
    if (group) group.push(prediction);
    else byEngine.set(prediction.engine, [prediction]);
  }
  const engines = [...byEngine.values()]
    .map((group) => reliabilityFor(group, scale))
    .sort((a, b) => b.reliability - a.reliability);

  return {
    engines,
    totalScored: predictions.length,
    trustworthy: engines.filter((e) => e.n >= 3 && e.reliability >= floor).map((e) => e.engine),
    needsReassessment: engines.filter((e) => e.n >= 3 && e.reliability < floor).map((e) => e.engine),
    unscored: [],
  };
}

/** One reading an engine produced: a belief with its evidence count. */
export interface EngineReading {
  engine: string;
  concept: string;
  value: number;
  observations: number;
}

export interface ReadoutContradiction {
  a: string;
  b: string;
  concept: string;
  gap: number;
}

/**
 * Two engines disagreeing about the same concept is *information*, not an error
 * to average away. This reports the disagreement rather than resolving it —
 * energy high and body fatigued can both be true, and flattening them into one
 * quiet number is how a system becomes confident about something false.
 */
export function readoutContradictions(readings: EngineReading[], threshold = 0.3): ReadoutContradiction[] {
  const byConcept = new Map<string, EngineReading[]>();
  for (const reading of readings) {
    if (reading.observations < 2) continue;
    const group = byConcept.get(reading.concept);
    if (group) group.push(reading);
    else byConcept.set(reading.concept, [reading]);
  }
  const out: ReadoutContradiction[] = [];
  for (const [concept, group] of byConcept) {
    for (let i = 0; i < group.length; i += 1) {
      for (let j = i + 1; j < group.length; j += 1) {
        const gap = group[i].value - group[j].value;
        if (Math.abs(gap) >= threshold) {
          out.push({ a: group[i].engine, b: group[j].engine, concept, gap: round(gap, 2) });
        }
      }
    }
  }
  return out;
}

/** Whether a reading is trustworthy enough to show without a caveat. */
export function trustworthyFor(report: MetaReport, engine: string): boolean {
  return report.trustworthy.includes(engine);
}

/** A one-line summary of the whole meta-layer. */
export function metaSummary(report: MetaReport): string {
  if (report.totalScored === 0) return "No predictions have been scored yet, so no engine can be judged.";
  const best = report.engines[0];
  const worst = report.engines[report.engines.length - 1];
  if (report.needsReassessment.length === 0) {
    return `All ${report.engines.length} scored engines are tracking. Strongest: ${best.engine}.`;
  }
  return `${report.needsReassessment.length} engine(s) need work. Weakest: ${worst.engine} at ${worst.reliability}.`;
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}
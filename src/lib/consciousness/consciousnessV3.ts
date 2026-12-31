/**
 * consciousnessV3.ts — development upgrades (F17): 11-band view, growth
 * velocity, regression, witness quality, dark-night risk, bypassing risk.
 *
 * Everything is a lens, not a diagnosis: deterministic thresholds, explicit
 * reasons, and unknown stays null.
 */

const DAY_MS = 86_400_000;
const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const round3 = (v: number) => Math.round(v * 1000) / 1000;
const round2 = (v: number) => Math.round(v * 100) / 100;

// ── 11-band developmental view (the vision's bands, alongside V-21) ──────────

export interface VBand11 {
  band: number;
  id: string;
  name: string;
}

export const V_BANDS_11: readonly VBand11[] = [
  { band: 1, id: "survival", name: "Survival" },
  { band: 2, id: "security", name: "Security" },
  { band: 3, id: "desire", name: "Desire" },
  { band: 4, id: "achievement", name: "Achievement" },
  { band: 5, id: "exploration", name: "Exploration" },
  { band: 6, id: "understanding", name: "Understanding" },
  { band: 7, id: "integration", name: "Integration" },
  { band: 8, id: "compassion", name: "Compassion" },
  { band: 9, id: "witnessing", name: "Witnessing" },
  { band: 10, id: "transcendence", name: "Transcendence" },
  { band: 11, id: "unity", name: "Unity" },
] as const;

/** Map the 0–10 stored V value onto the 11-band view. */
export function vBand11FromValue(value: number): VBand11 {
  const v = Math.max(0, Math.min(10, Number.isFinite(value) ? value : 0));
  const band = Math.min(11, Math.max(1, Math.floor(v) + 1));
  return V_BANDS_11[band - 1];
}

/** Map a V-21 stage (1–21) onto the 11-band view. */
export function vBand11FromStage(stage: number): VBand11 {
  const s = Math.max(1, Math.min(21, Math.round(Number.isFinite(stage) ? stage : 1)));
  const band = Math.min(11, Math.ceil(s / 2));
  return V_BANDS_11[band - 1];
}

// ── Growth velocity + regression ─────────────────────────────────────────────

export interface VPoint {
  at: string;
  value: number;
}

function sortedValid(points: readonly VPoint[]): VPoint[] {
  return points
    .filter((p) => Number.isFinite(Date.parse(p.at)) && Number.isFinite(p.value))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

/** Change in V per 30 days over the observed window. Null when <2 points. */
export function growthVelocity(points: readonly VPoint[]): number | null {
  const sorted = sortedValid(points);
  if (sorted.length < 2) return null;
  const days = (Date.parse(sorted[sorted.length - 1].at) - Date.parse(sorted[0].at)) / DAY_MS;
  if (!(days > 0)) return null;
  const delta = sorted[sorted.length - 1].value - sorted[0].value;
  return round3((delta / days) * 30);
}

export interface RegressionReading {
  regressed: boolean;
  delta: number | null;
  reason: string;
}

/**
 * A regression = the latest value fell more than `threshold` below the
 * previous peak inside the window.
 */
export function detectVRegression(
  points: readonly VPoint[],
  opts: { threshold?: number } = {},
): RegressionReading {
  const sorted = sortedValid(points);
  const threshold = opts.threshold ?? 0.6;
  if (sorted.length < 2) {
    return { regressed: false, delta: null, reason: "not enough history" };
  }
  const latest = sorted[sorted.length - 1].value;
  const priorPeak = Math.max(...sorted.slice(0, -1).map((p) => p.value));
  const delta = round3(latest - priorPeak);
  const regressed = delta <= -threshold;
  return {
    regressed,
    delta,
    reason: regressed
      ? `latest ${latest} fell ${Math.abs(delta)} below prior peak ${priorPeak}`
      : `latest ${latest} is within ${threshold} of prior peak ${priorPeak}`,
  };
}

// ── Witness quality ──────────────────────────────────────────────────────────

export interface WitnessInput {
  stability: number;
  depth: number;
  gap: number;
}

export type WitnessBand = "starting" | "developing" | "established" | "deep";

export interface WitnessQualityReading {
  quality: number;
  band: WitnessBand;
}

/** One witness quality score from the three profile coordinates. */
export function witnessQuality(input: WitnessInput): WitnessQualityReading {
  const stability = clamp01(input.stability);
  const depth = clamp01(input.depth);
  const gap = clamp01(input.gap);
  const quality = round2(span(stability * 0.4 + depth * 0.4 + (1 - gap) * 0.2));
  const band: WitnessBand =
    quality >= 0.8 ? "deep" : quality >= 0.6 ? "established" : quality >= 0.35 ? "developing" : "starting";
  return { quality, band };
}

function span(v: number): number {
  return clamp01(v);
}

// ── Dark night risk ──────────────────────────────────────────────────────────

export interface DarkNightInput {
  vDelta: number | null;
  witnessQuality: number;
  lifeStress: number;
  energy: "low" | "medium" | "high" | null;
  moodTrend?: number | null;
}

export interface DarkNightReading {
  risk: number;
  level: "none" | "watch" | "care";
  reasons: string[];
}

/** Watch for a regression + low light + high stress — never a diagnosis. */
export function darkNightRisk(input: DarkNightInput): DarkNightReading {
  const reasons: string[] = [];
  let risk = 0;
  if (input.vDelta !== null && input.vDelta < -0.3) {
    risk += 0.3;
    reasons.push(`V dropped ${round2(input.vDelta)}`);
  }
  if (input.witnessQuality < 0.4) {
    risk += 0.2;
    reasons.push("witness quality low");
  }
  if (input.lifeStress >= 0.6) {
    risk += 0.25;
    reasons.push("high life stress");
  }
  if (input.energy === "low") {
    risk += 0.15;
    reasons.push("energy low");
  }
  if (typeof input.moodTrend === "number" && input.moodTrend < -0.2) {
    risk += 0.2;
    reasons.push("mood declining");
  }
  const r = round2(clamp01(risk));
  const level: DarkNightReading["level"] = r >= 0.6 ? "care" : r >= 0.3 ? "watch" : "none";
  return { risk: r, level, reasons };
}

// ── Spiritual bypassing risk ─────────────────────────────────────────────────

export interface BypassingInput {
  /** 0–10 practice/insight depth. */
  practiceLevel: number;
  insightDepth: number;
  /** 0–1 integration evidence in daily life. */
  integration: number;
}

export interface BypassingReading {
  risk: number;
  flagged: boolean;
  reasons: string[];
}

/** High practice/insight with low life integration — a lens, not a verdict. */
export function bypassingRisk(input: BypassingInput): BypassingReading {
  const practice = clamp01(input.practiceLevel / 10);
  const insight = clamp01(input.insightDepth / 10);
  const integration = clamp01(input.integration);
  const inner = practice * 0.5 + insight * 0.5;
  const risk = round2(clamp01(inner - integration));
  const reasons: string[] = [];
  if (risk >= 0.35) {
    reasons.push("inner practice is ahead of lived integration");
    if (practice >= 0.6) reasons.push("practice level high");
    if (integration < 0.35) reasons.push("integration evidence low");
  }
  return { risk, flagged: risk >= 0.35, reasons };
}

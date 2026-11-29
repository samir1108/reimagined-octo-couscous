/**
 * SOUL ENGINE — the lifelong model of one practitioner.
 *
 * The session brain decides what fits *right now*. The soul engine answers the
 * question the app has never been able to answer: *who is this person after
 * ten years, and what phase of the path are they in?*
 *
 * It is a read model derived from tables the app already keeps
 * (user_consciousness_profile, user_practice_constellation, active_loops,
 * user_session_streaks, sessions) — no new table is required. Everything here
 * is pure; `soulReader.ts` does the DB reads and hands the rows in.
 *
 * The model carries two things the rest of the app needs:
 *   • phase        — one of the seven life phases (curiosity → surrender)
 *   • fingerprint  — a stable behavioural signature ("grinder|morning|high")
 *                    so the companion can meet the same person the same way
 *                    across surfaces and across days.
 */

export type SoulPhase =
  | "curiosity"
  | "awakening"
  | "dip"
  | "practice"
  | "plateau"
  | "deepening"
  | "surrender";

export type SoulEnergy = "low" | "medium" | "high";

export interface SoulModel {
  userId: string;
  journeyDay: number;
  vLevel: number;
  overallBand: number;
  /** Per-dimension band, e.g. { body: 6, emotion: 3, thought: 7, awareness: 5 }. */
  dimensionBands: Record<string, number>;
  weakestDimension: string;
  activeLoops: string[];
  loopsResolvedCount: number;
  /** Per-practice level, e.g. { observe: 7, witness: 3 }. */
  practiceLevels: Record<string, number>;
  streakCurrent: number;
  streakLongest: number;
  totalSessions: number;
  /** Days since the last completed session (0 = today). */
  gapDays: number;
  energy: SoulEnergy;
  phase: SoulPhase;
  /** e.g. "grinder|morning|high" */
  fingerprint: string;
  /** Days per sitting — a slow reader is a different companion. */
  cadence: "daily" | "steady" | "sparse" | "dormant";
}

export interface SoulPhaseInput {
  journeyDay: number;
  vLevel: number;
  overallBand: number;
  totalSessions: number;
  gapDays: number;
  streakCurrent: number;
}

/**
 * Decide the life phase. Precedence matters: a returning user in "dip" must
 * not be treated as "awakening" just because their journey-day is small.
 *
 *   curiosity  — nothing done yet (day 1 or zero sessions)
 *   dip        — has a history, but has fallen away (long gap, broken streak)
 *   surrender  — awareness has stabilised (vLevel/band high): less to do
 *   deepening  — deep practice established
 *   plateau    — lots of sessions, little movement: needs spiral, not novelty
 *   awakening  — first three weeks
 *   practice   — the long middle; the default
 */
export function deriveSoulPhase(input: SoulPhaseInput): SoulPhase {
  const { journeyDay, vLevel, overallBand, totalSessions, gapDays, streakCurrent } = input;

  if (journeyDay <= 1 || totalSessions === 0) return "curiosity";

  // Fell away after having built something. This is the phase the app must
  // handle most gently — it is where people quit for good.
  if (gapDays >= 14 && totalSessions > 3) return "dip";

  if (vLevel >= 8 || overallBand >= 8) return "surrender";
  if (vLevel >= 6) return "deepening";

  // Lots of practice, but the streak has gone cold → stalled, needs a spiral.
  if (totalSessions >= 100 && streakCurrent <= 2) return "plateau";

  if (journeyDay <= 21) return "awakening";

  return "practice";
}

export interface SoulCadenceInput {
  totalSessions: number;
  streakCurrent: number;
  gapDays: number;
}

/** How often this person actually shows up. */
export function deriveCadence(input: SoulCadenceInput): SoulModel["cadence"] {
  const { totalSessions, streakCurrent, gapDays } = input;
  if (totalSessions === 0) return "dormant";
  if (gapDays >= 14) return "dormant";
  if (streakCurrent >= 7) return "daily";
  if (streakCurrent >= 3) return "steady";
  return "sparse";
}

export interface SoulFingerprintInput {
  streakCurrent: number;
  totalSessions: number;
  hour: number;
  energy: SoulEnergy;
}

/**
 * Behavioural signature: how the person practises, not what they do for a
 * living. Kept coarse on purpose — three axes, stable, human-readable.
 *
 *   grinder — high streak
 *   steady  — some streak
 *   wanderer— little streak
 *
 *   gate    — the hour they usually open the app
 */
export function deriveSoulFingerprint(input: SoulFingerprintInput): string {
  const { streakCurrent, totalSessions, hour, energy } = input;

  let habit: "grinder" | "steady" | "wanderer" | "newcomer";
  if (totalSessions === 0) habit = "newcomer";
  else if (streakCurrent >= 7) habit = "grinder";
  else if (streakCurrent >= 3) habit = "steady";
  else habit = "wanderer";

  let gate: "morning" | "midday" | "evening" | "night";
  if (hour >= 5 && hour < 12) gate = "morning";
  else if (hour >= 12 && hour < 17) gate = "midday";
  else if (hour >= 17 && hour < 21) gate = "evening";
  else gate = "night";

  return `${habit}|${gate}|${energy}`;
}

/** Raw rows, already flattened, that the reader hands to the pure builder. */
export interface RawSoul {
  userId: string;
  journeyDay: number;
  vLevel: number;
  overallBand: number;
  dimensionBands: Record<string, number>;
  practiceLevels: Record<string, number>;
  activeLoops: string[];
  loopsResolvedCount: number;
  streakCurrent: number;
  streakLongest: number;
  totalSessions: number;
  gapDays: number;
  hour: number;
  energy: SoulEnergy;
}

/** Find the weakest measured dimension; ties fall back to 'awareness'. */
export function findWeakestSoulDimension(dimensionBands: Record<string, number>): string {
  const entries = Object.entries(dimensionBands).filter(([, v]) => Number.isFinite(v));
  if (!entries.length) return "awareness";
  entries.sort((a, b) => a[1] - b[1]);
  return entries[0][0];
}

/** Build the soul model from raw rows. Pure and deterministic. */
export function buildSoulModel(raw: RawSoul): SoulModel {
  const phase = deriveSoulPhase({
    journeyDay: raw.journeyDay,
    vLevel: raw.vLevel,
    overallBand: raw.overallBand,
    totalSessions: raw.totalSessions,
    gapDays: raw.gapDays,
    streakCurrent: raw.streakCurrent,
  });

  return {
    userId: raw.userId,
    journeyDay: raw.journeyDay,
    vLevel: raw.vLevel,
    overallBand: raw.overallBand,
    dimensionBands: raw.dimensionBands,
    weakestDimension: findWeakestSoulDimension(raw.dimensionBands),
    activeLoops: raw.activeLoops,
    loopsResolvedCount: raw.loopsResolvedCount,
    practiceLevels: raw.practiceLevels,
    streakCurrent: raw.streakCurrent,
    streakLongest: raw.streakLongest,
    totalSessions: raw.totalSessions,
    gapDays: raw.gapDays,
    energy: raw.energy,
    phase,
    fingerprint: deriveSoulFingerprint({
      streakCurrent: raw.streakCurrent,
      totalSessions: raw.totalSessions,
      hour: raw.hour,
      energy: raw.energy,
    }),
    cadence: deriveCadence({
      totalSessions: raw.totalSessions,
      streakCurrent: raw.streakCurrent,
      gapDays: raw.gapDays,
    }),
  };
}

export interface SoulCompletionSignal {
  completedStepCount: number;
  qualityScore: number;
  loopsTouched: string[];
}

/**
 * Evolve the soul after one completed sitting.
 *
 * Deliberately small: streak and journey-day bookkeeping belong to
 * `session/completion.ts`. This only advances what the *soul model* owns —
 * session count, gap reset, and a resolved-loop tally when the quality was
 * high enough to count a loop as worked through.
 */
export function evolveSoul(
  soul: SoulModel,
  completion: SoulCompletionSignal,
): SoulModel {
  const totalSessions = soul.totalSessions + 1;
  const resolved = completion.qualityScore >= 0.7 ? completion.loopsTouched.length : 0;
  const loopsResolvedCount = Math.min(
    soul.loopsResolvedCount + resolved,
    soul.loopsResolvedCount + completion.loopsTouched.length,
  );

  return buildSoulModel({
    userId: soul.userId,
    journeyDay: soul.journeyDay,
    vLevel: soul.vLevel,
    overallBand: soul.overallBand,
    dimensionBands: soul.dimensionBands,
    practiceLevels: soul.practiceLevels,
    activeLoops: soul.activeLoops,
    loopsResolvedCount,
    streakCurrent: soul.streakCurrent,
    streakLongest: soul.streakLongest,
    totalSessions,
    gapDays: 0,
    hour: new Date().getHours(),
    energy: soul.energy,
  });
}

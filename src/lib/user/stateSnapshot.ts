/**
 * stateSnapshot.ts — persist the Unified State Vector (F8).
 *
 * One cheap write per day: the full state goes into `human_states`, and the
 * scalar scores (V, H, witness…) go into `intelligence_scores` for longitudinal
 * queries. Reads of analytics then use snapshots instead of live computes.
 */
import type { UnifiedStateVector } from "@/lib/intelligence/unifiedState";

const round3 = (v: number) => Math.round(v * 1000) / 1000;

export function snapshotDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export interface HumanStateRow {
  user_id: string;
  captured_on: string;
  v_level: number | null;
  h_level: number | null;
  state: Record<string, unknown>;
  top_mirrors: Array<{ id: string; score: number; reasons: string[] }>;
}

export interface IntelligenceScoreRow {
  user_id: string;
  score_type: string;
  score: number;
  band: string | null;
  recorded_on: string;
}

/** The full state snapshot row for human_states. */
export function buildHumanStateRow(
  userId: string,
  state: UnifiedStateVector,
  capturedOn: string = snapshotDate(),
): HumanStateRow {
  return {
    user_id: userId,
    captured_on: capturedOn,
    v_level: state.vLevel,
    h_level: state.hLevel,
    state: {
      generatedAt: state.generatedAt,
      witness: state.witness,
      energy: state.energy,
      loops: state.loops,
      dimensionBands: state.dimensionBands,
      lifeStress: state.lifeStress,
      weakestDimensions: state.weakestDimensions,
    },
    top_mirrors: state.salience.map((s) => ({ id: s.id, score: s.score, reasons: s.reasons })),
  };
}

/** Scalar longitudinal scores (null/absent values are skipped, never invented). */
export function buildIntelligenceScoreRows(
  userId: string,
  state: UnifiedStateVector,
  recordedOn: string = snapshotDate(),
): IntelligenceScoreRow[] {
  const rows: IntelligenceScoreRow[] = [];
  const add = (scoreType: string, score: number | null | undefined, band: string | null = null) => {
    if (typeof score !== "number" || !Number.isFinite(score)) return;
    rows.push({ user_id: userId, score_type: scoreType, score: round3(score), band, recorded_on: recordedOn });
  };
  add("v_level", state.vLevel);
  add("h_level", state.hLevel);
  add("witness_stability", state.witness.stability);
  add("witness_depth", state.witness.depth);
  add("witness_gap", state.witness.gap);
  add("life_stress", state.lifeStress);
  return rows;
}

export interface StateSnapshotBundle {
  humanState: HumanStateRow;
  intelligenceScores: IntelligenceScoreRow[];
}

export function buildStateSnapshot(
  userId: string,
  state: UnifiedStateVector,
  now: Date = new Date(),
): StateSnapshotBundle {
  const day = snapshotDate(now);
  return {
    humanState: buildHumanStateRow(userId, state, day),
    intelligenceScores: buildIntelligenceScoreRows(userId, state, day),
  };
}

interface SnapshotClient {
  from(table: string): {
    upsert(rows: Record<string, unknown>[], opts: { onConflict: string }): PromiseLike<{ error: { message?: string } | null }>;
  };
}

/** Best-effort write of the snapshot bundle. Never fails the caller. */
export async function saveStateSnapshot(
  client: unknown,
  userId: string,
  state: UnifiedStateVector,
  now: Date = new Date(),
): Promise<boolean> {
  if (!userId) return false;
  try {
    const db = client as SnapshotClient;
    const bundle = buildStateSnapshot(userId, state, now);
    const a = await db
      .from("human_states")
      .upsert([bundle.humanState as unknown as Record<string, unknown>], { onConflict: "user_id,captured_on" });
    if (a?.error) return false;
    if (bundle.intelligenceScores.length > 0) {
      await db
        .from("intelligence_scores")
        .upsert(bundle.intelligenceScores as unknown as Record<string, unknown>[], {
          onConflict: "user_id,score_type,recorded_on",
        });
    }
    return true;
  } catch {
    return false;
  }
}

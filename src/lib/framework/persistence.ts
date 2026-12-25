/**
 * persistence.ts — store for P2 check-ins: state-space readings and
 * observation assessments. Best-effort: a failed write never throws.
 */

import { stateReadingFromRow, type StateAxisId, type StateSpaceReadingInput } from "./stateSpace";
import type { ObservationResult } from "./observation";

export interface FrameworkStoreClient {
  from(table: string): {
    insert(rows: Record<string, unknown>[]): PromiseLike<{ error: { message: string } | null }>;
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options: { ascending: boolean }): {
          limit(count: number): PromiseLike<{
            data: Array<Record<string, unknown>> | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  };
}

export interface StateSpaceCheckin {
  id: string;
  at: string;
  reading: Record<StateAxisId, number>;
  note: string;
}

export interface ObservationRecord {
  id: string;
  at: string;
  overall: number | null;
  band: string | null;
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `p2-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export async function saveStateSpaceReading(
  client: unknown,
  userId: string,
  reading: StateSpaceReadingInput,
  note = "",
): Promise<StateSpaceCheckin | null> {
  if (!userId) return null;
  const full = stateReadingFromRow({
    alertness: reading.alertness === undefined ? 5 : reading.alertness,
    self_awareness: reading.selfAwareness === undefined ? 5 : reading.selfAwareness,
    valence: reading.valence === undefined ? 5 : reading.valence,
    clarity: reading.clarity === undefined ? 5 : reading.clarity,
    openness: reading.openness === undefined ? 5 : reading.openness,
    temporal: reading.temporal === undefined ? 5 : reading.temporal,
  });
  const id = newId();
  const at = new Date().toISOString();
  const store = client as FrameworkStoreClient;
  try {
    const { error } = await store.from("state_space_readings").insert([
      {
        id,
        user_id: userId,
        at,
        alertness: full.alertness,
        self_awareness: full.selfAwareness,
        valence: full.valence,
        clarity: full.clarity,
        openness: full.openness,
        temporal: full.temporal,
        note: note.slice(0, 2000),
      },
    ]);
    if (error) return null;
    return { id, at, reading: full, note };
  } catch {
    return null;
  }
}

export async function listStateSpaceReadings(
  client: unknown,
  userId: string,
  limit = 30,
): Promise<StateSpaceCheckin[]> {
  if (!userId) return [];
  const store = client as FrameworkStoreClient;
  try {
    const { data, error } = await store
      .from("state_space_readings")
      .select("id, at, alertness, self_awareness, valence, clarity, openness, temporal, note")
      .eq("user_id", userId)
      .order("at", { ascending: false })
      .limit(Math.max(1, Math.min(100, Math.round(limit))));
    if (error || !Array.isArray(data)) return [];
    return data.map((row) => ({
      id: String(row.id ?? ""),
      at: String(row.at ?? ""),
      reading: stateReadingFromRow(row as Record<string, number | null | undefined>),
      note: String(row.note ?? ""),
    }));
  } catch {
    return [];
  }
}

export async function saveObservationAssessment(
  client: unknown,
  userId: string,
  result: ObservationResult,
): Promise<boolean> {
  if (!userId || result.overall === null) return false;
  const subscores: Record<string, number | null> = {};
  for (const dim of result.dimensions) subscores[dim.id] = dim.score;
  const store = client as FrameworkStoreClient;
  try {
    const { error } = await store.from("observation_assessments").insert([
      {
        id: newId(),
        user_id: userId,
        at: new Date().toISOString(),
        overall: result.overall,
        band: result.bandLabel,
        subscores,
      },
    ]);
    return !error;
  } catch {
    return false;
  }
}

export async function listObservationAssessments(
  client: unknown,
  userId: string,
  limit = 20,
): Promise<ObservationRecord[]> {
  if (!userId) return [];
  const store = client as FrameworkStoreClient;
  try {
    const { data, error } = await store
      .from("observation_assessments")
      .select("id, at, overall, band")
      .eq("user_id", userId)
      .order("at", { ascending: false })
      .limit(Math.max(1, Math.min(100, Math.round(limit))));
    if (error || !Array.isArray(data)) return [];
    return data.map((row) => ({
      id: String(row.id ?? ""),
      at: String(row.at ?? ""),
      overall: typeof row.overall === "number" ? row.overall : Number(row.overall) || null,
      band: row.band ? String(row.band) : null,
    }));
  } catch {
    return [];
  }
}

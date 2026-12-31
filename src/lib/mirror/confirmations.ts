/**
 * confirmations.ts — the reader's right to correct the Mirror.
 *
 * Inferred insights are hypotheses. A person can confirm, correct, or dismiss
 * any of them, and that verdict is remembered and travels with the insight.
 * Persistence is best-effort: if the database table has not been migrated yet
 * the verdict still survives locally on this device.
 */
import { supabase } from "@/lib/supabase";

export type ConfirmationStatus = "confirmed" | "corrected" | "dismissed";

export interface InsightConfirmation {
  insightId: string;
  status: ConfirmationStatus;
  note?: string | null;
  at: string;
}

const localKey = (userId: string) => `mirror:confirmations:${userId}`;

function readLocal(userId: string): Record<string, InsightConfirmation> {
  try {
    const raw = localStorage.getItem(localKey(userId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocal(userId: string, all: Record<string, InsightConfirmation>): void {
  try {
    localStorage.setItem(localKey(userId), JSON.stringify(all));
  } catch {
    /* storage may be unavailable — non-fatal */
  }
}

export async function loadConfirmations(userId: string): Promise<Record<string, InsightConfirmation>> {
  const local = readLocal(userId);
  if (!userId) return local;
  try {
    const { data, error } = await (supabase as any)
      .from("insight_confirmations")
      .select("insight_id,status,note,updated_at")
      .eq("user_id", userId);
    if (error || !Array.isArray(data)) return local;
    const merged: Record<string, InsightConfirmation> = { ...local };
    for (const row of data) {
      const id = String(row.insight_id);
      const at = String(row.updated_at || new Date().toISOString());
      // DB wins when it is newer.
      if (!merged[id] || new Date(at).getTime() >= new Date(merged[id].at).getTime()) {
        merged[id] = { insightId: id, status: row.status, note: row.note ?? null, at };
      }
    }
    return merged;
  } catch {
    return local;
  }
}

export async function saveConfirmation(
  userId: string,
  insightId: string,
  status: ConfirmationStatus,
  note?: string,
): Promise<InsightConfirmation> {
  const at = new Date().toISOString();
  const record: InsightConfirmation = { insightId, status, note: note ?? null, at };

  const local = readLocal(userId);
  local[insightId] = record;
  writeLocal(userId, local);

  if (!userId) return record;
  try {
    await (supabase as any)
      .from("insight_confirmations")
      .upsert(
        {
          user_id: userId,
          insight_id: insightId,
          status,
          note: note ?? null,
          updated_at: at,
        },
        { onConflict: "user_id,insight_id" },
      );
  } catch {
    /* local copy is the fallback */
  }
  return record;
}

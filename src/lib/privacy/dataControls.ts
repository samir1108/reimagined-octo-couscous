/**
 * dataControls.ts — export + scoped delete for the reader's own data (F22).
 *
 * Export returns the full Observation list (with ontology version); delete
 * removes every evidence row in one consent scope only. Both are best-effort.
 */
import type { Observation, ConsentScope } from "@/lib/intelligence/observation";
import { loadEvidence } from "@/lib/intelligence/evidenceEngine";

export interface EvidenceExport {
  exportedAt: string;
  count: number;
  observations: Observation[];
}

/** Export the reader's evidence store (up to `limit` recent rows). */
export async function exportEvidence(
  client: unknown,
  userId: string,
  limit = 1000,
): Promise<EvidenceExport> {
  const observations = await loadEvidence(client, userId, { limit });
  return {
    exportedAt: new Date().toISOString(),
    count: observations.length,
    observations,
  };
}

/**
 * Delete every evidence row in one consent scope. `general` bulk-deletes all
 * rows for the user? No — it deletes only rows whose consent_scope is general.
 */
export async function deleteEvidenceByScope(
  client: unknown,
  userId: string,
  scope: ConsentScope,
): Promise<boolean> {
  if (!userId) return false;
  try {
    const db = client as {
      from(table: string): {
        delete(): {
          eq(column: string, value: string): {
            eq(column: string, value: string): PromiseLike<{ error: { message?: string } | null }>;
          };
        };
      };
    };
    const res = await db.from("evidence_records").delete().eq("user_id", userId).eq("consent_scope", scope);
    return !res?.error;
  } catch {
    return false;
  }
}

/** Delete all of the reader's evidence (full reset) — best-effort. */
export async function deleteAllEvidence(client: unknown, userId: string): Promise<boolean> {
  if (!userId) return false;
  try {
    const db = client as {
      from(table: string): {
        delete(): { eq(column: string, value: string): PromiseLike<{ error: { message?: string } | null }> };
      };
    };
    const res = await db.from("evidence_records").delete().eq("user_id", userId);
    return !res?.error;
  } catch {
    return false;
  }
}

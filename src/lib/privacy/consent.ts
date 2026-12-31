/**
 * consent.ts — granular consent scopes (F22).
 *
 * A scope the reader has not granted is never read back into the model.
 * `general` is implicit; the other four (health, journal, relationships,
 * behaviour) must be granted in signal_consents (or via setConsent).
 *
 * Pure filtering helpers are separated from storage so every reader can test
 * them without a database.
 */
import type { Observation, ConsentScope } from "@/lib/intelligence/observation";

export const CONSENT_SCOPES: readonly ConsentScope[] = [
  "general",
  "health",
  "journal",
  "relationships",
  "behaviour",
] as const;

export type ConsentMap = Record<ConsentScope, boolean>;

export const DEFAULT_CONSENTS: ConsentMap = {
  general: true,
  health: false,
  journal: false,
  relationships: false,
  behaviour: false,
};

export function blankConsents(): ConsentMap {
  return { ...DEFAULT_CONSENTS };
}

/** Is this scope allowed? general is always allowed. */
export function scopeAllowed(consents: Partial<ConsentMap> | null | undefined, scope: ConsentScope): boolean {
  if (scope === "general") return true;
  return Boolean(consents?.[scope]);
}

/** Drops observations whose scope the reader has not granted. */
export function filterByConsent(
  observations: readonly Observation[],
  consents: Partial<ConsentMap> | null | undefined,
): Observation[] {
  return observations.filter((o) => scopeAllowed(consents, o.consentScope));
}

/** Read consent rows from signal_consents → ConsentMap (missing = false). */
export async function loadConsents(client: unknown, userId: string): Promise<ConsentMap> {
  const out = blankConsents();
  if (!userId) return out;
  try {
    const db = client as {
      from(table: string): {
        select(columns: string): {
          eq(column: string, value: string): PromiseLike<{
            data: Array<{ source?: string; enabled?: boolean }> | null;
          }>;
        };
      };
    };
    const res = await db.from("signal_consents").select("source, enabled").eq("user_id", userId);
    for (const row of res?.data ?? []) {
      const scope = String(row.source ?? "") as ConsentScope;
      if ((CONSENT_SCOPES as readonly string[]).includes(scope)) {
        out[scope] = Boolean(row.enabled);
      }
    }
    return out;
  } catch {
    return out;
  }
}

/** Grant/revoke a scope: upsert signal_consents + append consent_events. */
export async function setConsent(
  client: unknown,
  userId: string,
  scope: ConsentScope,
  granted: boolean,
): Promise<boolean> {
  if (!userId) return false;
  try {
    const db = client as {
      from(table: string): {
        upsert(row: Record<string, unknown>, opts: { onConflict: string }): PromiseLike<{ error: { message?: string } | null }>;
        insert(row: Record<string, unknown>): PromiseLike<{ error: { message?: string } | null }>;
      };
    };
    const now = new Date().toISOString();
    const res = await db.from("signal_consents").upsert(
      {
        user_id: userId,
        source: scope,
        enabled: granted,
        granted_at: granted ? now : null,
        revoked_at: granted ? null : now,
      },
      { onConflict: "user_id,source" },
    );
    if (res?.error) return false;
    await db.from("consent_events").insert({ user_id: userId, scope, granted });
    return true;
  } catch {
    return false;
  }
}

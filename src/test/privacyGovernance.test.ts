import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  applyCorrection,
  applyCorrections,
  recordCorrection,
  type Correction,
} from "@/lib/intelligence/correctionLedger";
import {
  blankConsents,
  filterByConsent,
  loadConsents,
  scopeAllowed,
  setConsent,
} from "@/lib/privacy/consent";
import { deleteEvidenceByScope, exportEvidence } from "@/lib/privacy/dataControls";
import { normaliseObservation, type Observation } from "@/lib/intelligence/observation";

const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261231200000_corrections_consent.sql"), "utf8");

function obs(overrides: Partial<Observation> = {}): Observation {
  return normaliseObservation({
    userId: "u1",
    source: "journal",
    dimensionKey: "attention",
    value: 0.6,
    confidence: 0.8,
    observedAt: "2026-12-31T10:00:00.000Z",
    ...overrides,
  });
}

describe("consent scopes (F22)", () => {
  it("general is implicit, other scopes are opt-in and gate reads", () => {
    const consents = blankConsents();
    expect(scopeAllowed(consents, "general")).toBe(true);
    expect(scopeAllowed(consents, "health")).toBe(false);
    const list = [
      obs({ id: "a", consentScope: "general" }),
      obs({ id: "b", source: "wearable", consentScope: "health" }),
    ];
    expect(filterByConsent(list, consents).map((o) => o.id)).toEqual(["a"]);
    expect(filterByConsent(list, { ...consents, health: true }).map((o) => o.id)).toEqual(["a", "b"]);
  });

  it("loads consents from signal_consents and records a change in consent_events", async () => {
    const client = {
      from(table: string) {
        if (table === "signal_consents") {
          return {
            select: () => ({
              eq: async () => ({ data: [{ source: "health", enabled: true }] }),
            }),
            upsert: async (row: Record<string, unknown>) => {
              writes.push({ table, row });
              return { error: null };
            },
          };
        }
        return {
          insert: async (row: Record<string, unknown>) => {
            writes.push({ table, row });
            return { error: null };
          },
        };
      },
    };
    const writes: Array<{ table: string; row: Record<string, unknown> }> = [];
    const consents = await loadConsents(client, "u1");
    expect(consents.health).toBe(true);
    expect(consents.journal).toBe(false);
    expect(await setConsent(client, "u1", "journal", true)).toBe(true);
    expect(writes.some((w) => w.table === "consent_events" && w.row.granted === true)).toBe(true);
    expect(await setConsent({}, "u1", "journal", true)).toBe(false);
  });
});

describe("correction ledger (F22)", () => {
  it("not true lowers effective confidence, confirmed raises it, corrected overrides the value", () => {
    const original = obs();
    const notTrue = applyCorrection(original, { observationId: original.id, action: "not_true" });
    expect(notTrue.effectiveConfidence).toBeLessThan(original.confidence);
    expect(notTrue.effectiveValue).toBe(original.value);

    const confirmed = applyCorrection(original, { observationId: original.id, action: "confirmed" });
    expect(confirmed.effectiveConfidence).toBeGreaterThan(original.confidence);
    expect(confirmed.userVerified).toBe(true);

    const corrected = applyCorrection(original, {
      observationId: original.id,
      action: "corrected",
      correctedValue: 0.2,
    });
    expect(corrected.effectiveValue).toBe(0.2);
    expect(corrected.value).toBe(original.value);
  });

  it("applies the latest correction per observation and persists best-effort", async () => {
    const original = obs({ id: "o1" });
    const corrections: Correction[] = [
      { observationId: "o1", action: "not_true", createdAt: "2026-12-30T00:00:00Z" },
      { observationId: "o1", action: "confirmed", createdAt: "2026-12-31T00:00:00Z" },
    ];
    expect(applyCorrections([original], corrections)[0].effectiveConfidence).toBeGreaterThan(original.confidence);

    let inserted: Record<string, unknown> | null = null;
    const client = {
      from: () => ({
        insert: async (row: Record<string, unknown>) => {
          inserted = row;
          return { error: null };
        },
      }),
    };
    expect(await recordCorrection(client, "u1", { observationId: "o1", action: "not_true" })).toBe(true);
    expect(inserted).toMatchObject({ user_id: "u1", observation_id: "o1", action: "not_true" });
    expect(await recordCorrection({}, "u1", { observationId: "o1", action: "not_true" })).toBe(false);
  });
});

describe("data export + scoped delete (F22)", () => {
  it("exports evidence and deletes a single consent scope", async () => {
    const row = {
      id: "r1", user_id: "u1", dimension_key: "attention", layer: "state", kind: "reported",
      value: 0.5, source: "journal", confidence: 0.6,
      observed_at: "2026-12-31T10:00:00.000Z", consent_scope: "journal", ontology_version: "co.v1.0",
    };
    const readClient = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () => ({ limit: async () => ({ data: [row], error: null }) }),
          }),
        }),
      }),
    };
    const exp = await exportEvidence(readClient, "u1");
    expect(exp.count).toBe(1);
    expect(exp.observations[0].id).toBe("r1");

    const calls: Array<{ column: string; value: string }> = [];
    const writeClient = {
      from: () => ({
        delete: () => ({
          eq: (_column: string, value: string) => ({
            eq: async (column: string, value2: string) => {
              calls.push({ column, value: value2 });
              return { error: null };
            },
          }),
        }),
      }),
    };
    expect(await deleteEvidenceByScope(writeClient, "u1", "health")).toBe(true);
    expect(calls[0]).toEqual({ column: "consent_scope", value: "health" });
    expect(await deleteEvidenceByScope({}, "u1", "health")).toBe(false);
  });

  it("ships correction + consent audit tables with RLS", () => {
    expect(sql).toContain("create table if not exists public.user_corrections");
    expect(sql).toContain("create table if not exists public.consent_events");
    expect(sql).toContain("'not_true', 'confirmed', 'corrected'");
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("auth.uid() = user_id");
  });
});

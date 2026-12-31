import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const sql = readFileSync(
  resolve(process.cwd(), "supabase/migrations/20261231130000_evidence_records.sql"),
  "utf8",
);

describe("evidence_records migration (F4)", () => {
  it("creates the table with the full Observation fields", () => {
    expect(sql).toContain("create table if not exists public.evidence_records");
    for (const col of [
      "mirror_id", "dimension_key", "layer", "kind", "value", "qualitative",
      "source", "method", "confidence", "observed_at", "valid_until",
      "prev_value", "delta", "user_verified", "consent_scope", "ontology_version",
    ]) {
      expect(sql).toContain(col);
    }
    expect(sql).toContain("ontology_version text not null default 'co.v1.0'");
  });

  it("has RLS + owner-only policy + user indexes", () => {
    expect(sql).toContain("enable row level security");
    expect(sql).toContain("auth.uid() = user_id");
    expect(sql).toContain("evidence_records_user_time_idx");
    expect(sql).toContain("evidence_records_user_dimension_idx");
    expect(sql).toContain("evidence_records_user_mirror_idx");
  });

  it("enforces value bounds and enum checks", () => {
    expect(sql).toContain("value is null or (value >= 0 and value <= 1)");
    expect(sql).toContain("'measured','reported','inferred'");
    expect(sql).toContain("'general','health','journal','relationships','behaviour'");
  });
});

import { describe, expect, it } from "vitest";

import { TABLE_FACTS, TABLE_COUNT, UNREFERENCED_COUNT } from "@/lib/intelligence/table-registry.generated";
import {
  CONCEPTS,
  CONCEPT_IDS,
  DEPRECATED_TABLES,
  DERIVED_TABLES,
  classifyTable,
  dormantAuthoritativeTables,
  dormantConcepts,
  unmeasuredConcepts,
} from "@/lib/intelligence/ontology";

describe("table registry", () => {
  it("sees the full schema", () => {
    expect(TABLE_COUNT).toBeGreaterThan(300);
  });

  it("counts the dormant schema", () => {
    // The audit's headline number. If this drops, code has started using a
    // table it previously ignored, and its classification must be re-checked.
    expect(UNREFERENCED_COUNT).toBe(112);
  });

  it("gives every referenced table a provenance", () => {
    for (const [table, fact] of Object.entries(TABLE_FACTS)) {
      if (fact.total > 0) {
        expect(fact.usedBy, table).not.toBe("none");
      }
    }
  });
});

describe("ontology", () => {
  it("classifies every concept's authoritative table as authoritative", () => {
    for (const concept of Object.values(CONCEPTS) as Array<{ id: string; table: string | null }>) {
      if (!concept.table) continue;
      const classification = classifyTable(concept.table);
      expect(classification.status, `${concept.id} -> ${concept.table}`).toBe("AUTHORITATIVE");
    }
  });

  it("classifies derived tables against their source", () => {
    for (const table of Object.keys(DERIVED_TABLES)) {
      expect(classifyTable(table).status, table).toBe("DERIVED");
    }
  });

  it("classifies deprecated tables", () => {
    for (const table of Object.keys(DEPRECATED_TABLES)) {
      expect(classifyTable(table).status, table).toBe("DEPRECATED");
    }
  });

  it("names the unmeasured concepts — the build gaps", () => {
    const gaps = unmeasuredConcepts().map((concept) => concept.id);
    // These have no store at all. The build plan closes them in order.
    expect(gaps).toEqual(
      expect.arrayContaining(["energy", "attention", "breath", "sleep", "integration", "h_level"]),
    );
    expect(gaps.length).toBeGreaterThan(0);
  });

  it("names the dormant concepts — the ones with a table nobody writes", () => {
    const dormant = dormantConcepts().map((concept) => concept.id);
    expect([...dormant].sort()).toEqual(
      ["avoidance", "behaviour", "engine_reliability", "karma", "v_level", "witness"],
    );
  });

  it("names the authoritative tables that are never written", () => {
    // The build gap in one list: schema designed, engine absent.
    const tables = dormantAuthoritativeTables().map((entry) => entry.table);
    expect([...tables].sort()).toEqual([
      "engine_logs",
      "karma_events",
      "user_patterns",
      "v_level_history",
      "witness_sessions",
    ]);
  });

  it("keeps every concept id unique and labelled", () => {
    expect(new Set(CONCEPT_IDS).size).toBe(CONCEPT_IDS.length);
    for (const id of CONCEPT_IDS) {
      expect(CONCEPTS[id].label.length, id).toBeGreaterThan(2);
      expect(CONCEPTS[id].note.length, id).toBeGreaterThan(10);
    }
  });

  it("treats an authoritative-but-unwritten table as authoritative, not deprecated", () => {
    // v_level_history is the single source of truth for V-Level *and* nothing
    // writes it. Both facts must survive: classification says what the store
    // is, the registry facts say whether anyone uses it.
    const classification = classifyTable("v_level_history");
    expect(classification.status).toBe("AUTHORITATIVE");
    expect(TABLE_FACTS.v_level_history.total).toBe(0);
  });
});
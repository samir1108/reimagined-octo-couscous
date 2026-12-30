import { beforeEach, describe, expect, it } from "vitest";
import {
  EVIDENCE_V3_STORAGE_KEY,
  LEGACY_EVIDENCE_V1_STORAGE_KEY,
  clearEvidenceV3,
  emptyEvidenceV3,
  migrateLegacyEvidenceV1ToV3,
  readEvidenceV3,
  sanitizeEvidenceEntryV3,
  sanitizeEvidenceV3,
  writeEvidenceV3,
} from "./storage";

const legacyEntry = (overrides: Record<string, unknown> = {}) => ({
  practiceId: "cognitive_051_L0_1",
  domainId: "cognitive_051",
  level: "L0",
  completedAt: "2026-01-01T10:00:00.000Z",
  selfReport: 7,
  confidence: 6,
  attempts: 2,
  observations: 3,
  note: "felt clear",
  integration: "Reading",
  ...overrides,
});

describe("practice evidence v3 migration", () => {
  it("migrates legacy v1 evidence to taxonomy ids", () => {
    const store = migrateLegacyEvidenceV1ToV3({ "cognitive_051_L0_1": legacyEntry() });
    expect(store.version).toBe(3);
    const entry = store.entries["neuroscience:L0:1"];
    expect(entry).toBeDefined();
    expect(entry.domainId).toBe("neuroscience");
    expect(entry.level).toBe("L0");
    expect(entry.selfReport).toBe(7);
    expect(entry.attempts).toBe(2);
    expect(entry.source).toBe("v1-migration");
    expect(entry.note).toBe("felt clear");
  });

  it("merges collisions when two legacy domains map to one taxonomy domain", () => {
    const store = migrateLegacyEvidenceV1ToV3({
      "mind-thought_012_L0_1": legacyEntry({
        domainId: "mind-thought_012",
        completedAt: "2026-01-01T10:00:00.000Z",
        selfReport: 4,
        confidence: 3,
        attempts: 1,
      }),
      "cognitive_054_L0_1": legacyEntry({
        domainId: "cognitive_054",
        completedAt: "2026-02-01T10:00:00.000Z",
        selfReport: 8,
        confidence: 8,
        attempts: 2,
      }),
    });
    const entry = store.entries["focus:L0:1"];
    expect(entry).toBeDefined();
    expect(entry.attempts).toBe(3);
    expect(entry.selfReport).toBe(8);
    expect(entry.confidence).toBe(8);
    expect(entry.completedAt).toBe("2026-02-01T10:00:00.000Z");
  });

  it("drops entries that cannot be mapped", () => {
    const store = migrateLegacyEvidenceV1ToV3({
      unknown_legacy_L0_1: legacyEntry({ domainId: "unknown_legacy" }),
      "cognitive_051_L0_1": "not-an-object",
    });
    expect(Object.keys(store.entries)).toHaveLength(0);
  });

  it("returns an empty store for malformed input", () => {
    expect(migrateLegacyEvidenceV1ToV3(null).entries).toEqual({});
    expect(migrateLegacyEvidenceV1ToV3([]).entries).toEqual({});
  });
});

describe("practice evidence v3 sanitising", () => {
  it("rejects entries with an invalid id, date, or unknown domain", () => {
    expect(
      sanitizeEvidenceEntryV3({
        practiceId: "bad-id",
        completedAt: "2026-01-01T00:00:00.000Z",
      }),
    ).toBeNull();
    expect(
      sanitizeEvidenceEntryV3({
        practiceId: "observation:L0:1",
        completedAt: "not-a-date",
      }),
    ).toBeNull();
    expect(
      sanitizeEvidenceEntryV3({
        practiceId: "not-a-domain:L0:1",
        completedAt: "2026-01-01T00:00:00.000Z",
      }),
    ).toBeNull();
  });

  it("clamps numbers and normalises values", () => {
    const entry = sanitizeEvidenceEntryV3({
      practiceId: "observation:L0:1",
      domainId: "observation",
      completedAt: "2026-01-01T10:00:00.000Z",
      selfReport: "12",
      confidence: -5,
      attempts: 0,
      observations: 2.8,
      note: "x".repeat(3000),
      unknownField: "ignored",
    });
    expect(entry).not.toBeNull();
    expect(entry?.selfReport).toBe(10);
    expect(entry?.confidence).toBe(0);
    expect(entry?.attempts).toBe(1);
    expect(entry?.observations).toBe(2);
    expect(entry?.level).toBe("L0");
    expect(entry?.note?.length).toBe(2000);
    expect(entry).not.toHaveProperty("unknownField");
  });

  it("sanitises a stored map and keeps only valid entries", () => {
    const store = sanitizeEvidenceV3({
      version: 3,
      updatedAt: "2026-01-01T00:00:00.000Z",
      entries: {
        valid: {
          practiceId: "observation:L0:1",
          domainId: "observation",
          completedAt: "2026-01-01T10:00:00.000Z",
          selfReport: 5,
          confidence: 5,
        },
        broken: { practiceId: 42 },
      },
    });
    expect(store.version).toBe(3);
    expect(Object.keys(store.entries)).toEqual(["observation:L0:1"]);
  });
});

describe("practice evidence v3 storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("migrates legacy v1 localStorage into v3 on read", () => {
    window.localStorage.setItem(
      LEGACY_EVIDENCE_V1_STORAGE_KEY,
      JSON.stringify({ "cognitive_051_L0_1": legacyEntry() }),
    );
    const store = readEvidenceV3();
    expect(store.entries["neuroscience:L0:1"]).toBeDefined();
    expect(window.localStorage.getItem(EVIDENCE_V3_STORAGE_KEY)).toBeTruthy();
  });

  it("prefers the v3 store when present", () => {
    window.localStorage.setItem(
      EVIDENCE_V3_STORAGE_KEY,
      JSON.stringify({
        version: 3,
        updatedAt: "2026-01-01T00:00:00.000Z",
        entries: {
          "observation:L0:1": {
            practiceId: "observation:L0:1",
            domainId: "observation",
            completedAt: "2026-01-01T10:00:00.000Z",
            selfReport: 6,
            confidence: 6,
            attempts: 1,
          },
        },
      }),
    );
    const store = readEvidenceV3();
    expect(Object.keys(store.entries)).toEqual(["observation:L0:1"]);
  });

  it("writes and reads back evidence", () => {
    const store = emptyEvidenceV3();
    store.entries["observation:L1:2"] = {
      practiceId: "observation:L1:2",
      domainId: "observation",
      level: "L1",
      completedAt: "2026-01-01T10:00:00.000Z",
      selfReport: 8,
      confidence: 7,
      attempts: 1,
    };
    writeEvidenceV3(store);
    const read = readEvidenceV3();
    expect(read.entries["observation:L1:2"]?.selfReport).toBe(8);
  });

  it("returns an empty store on corrupt storage", () => {
    window.localStorage.setItem(EVIDENCE_V3_STORAGE_KEY, "{not json");
    window.localStorage.setItem(LEGACY_EVIDENCE_V1_STORAGE_KEY, "{also bad");
    expect(readEvidenceV3().entries).toEqual({});
  });

  it("clears the v3 store", () => {
    window.localStorage.setItem(EVIDENCE_V3_STORAGE_KEY, "{}");
    clearEvidenceV3();
    expect(window.localStorage.getItem(EVIDENCE_V3_STORAGE_KEY)).toBeNull();
  });
});

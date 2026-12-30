import type { PracticeEvidenceEntryV3, PracticeEvidenceV3, PracticeLevel } from "./types";
import { buildPracticeId, parsePracticeId } from "./ids";
import { mapLegacyPracticeId } from "./legacy";
import { getTaxonomyDomain } from "./taxonomy";

export const EVIDENCE_V3_STORAGE_KEY = "consciousos:practice-universe:evidence:v3";
export const LEGACY_EVIDENCE_V1_STORAGE_KEY = "consciousos:practice-universe:evidence:v1";
export const PRACTICE_EVIDENCE_EVENT = "practice-evidence-updated";

const LEVELS: readonly PracticeLevel[] = ["L0", "L1", "L2", "L3", "L4", "L5"];
const MAX_TEXT_LENGTH = 2000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function toFiniteNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, MAX_TEXT_LENGTH);
}

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

export function emptyEvidenceV3(): PracticeEvidenceV3 {
  return { version: 3, updatedAt: new Date().toISOString(), entries: {} };
}

export function sanitizeEvidenceEntryV3(
  raw: unknown,
  fallbackId?: string,
): PracticeEvidenceEntryV3 | null {
  if (!isRecord(raw)) return null;
  const practiceId = typeof raw.practiceId === "string" ? raw.practiceId : fallbackId;
  if (!practiceId) return null;
  const parsed = parsePracticeId(practiceId);
  if (!parsed) return null;
  if (!getTaxonomyDomain(parsed.domainId)) return null;
  if (typeof raw.domainId === "string" && raw.domainId !== parsed.domainId) return null;
  if (!isValidDate(raw.completedAt)) return null;

  const observationsRaw = toFiniteNumber(raw.observations, -1);
  const durationRaw = toFiniteNumber(raw.durationSec, -1);
  const source =
    raw.source === "v1-migration" || raw.source === "practice" ? raw.source : undefined;

  return {
    practiceId,
    domainId: parsed.domainId,
    level: parsed.level,
    completedAt: new Date(raw.completedAt).toISOString(),
    selfReport: clamp(toFiniteNumber(raw.selfReport, 0), 0, 10),
    confidence: clamp(toFiniteNumber(raw.confidence, 0), 0, 10),
    attempts: Math.max(1, Math.floor(toFiniteNumber(raw.attempts, 1))),
    observations: observationsRaw >= 0 ? Math.floor(observationsRaw) : undefined,
    note: cleanText(raw.note),
    integration: cleanText(raw.integration),
    durationSec: durationRaw >= 0 ? Math.round(durationRaw) : undefined,
    source,
  };
}

export function sanitizeEvidenceV3(raw: unknown): PracticeEvidenceV3 {
  const entries: Record<string, PracticeEvidenceEntryV3> = {};
  if (isRecord(raw) && isRecord(raw.entries)) {
    for (const [key, value] of Object.entries(raw.entries)) {
      const entry = sanitizeEvidenceEntryV3(value, key);
      if (entry) entries[entry.practiceId] = entry;
    }
  }
  return {
    version: 3,
    updatedAt: isRecord(raw) && isValidDate(raw.updatedAt) ? raw.updatedAt : new Date().toISOString(),
    entries,
  };
}

function mergeEvidenceEntries(
  existing: PracticeEvidenceEntryV3,
  incoming: PracticeEvidenceEntryV3,
): PracticeEvidenceEntryV3 {
  const incomingIsNewer = Date.parse(incoming.completedAt) >= Date.parse(existing.completedAt);
  const newer = incomingIsNewer ? incoming : existing;
  const older = incomingIsNewer ? existing : incoming;
  const observations = (existing.observations ?? 0) + (incoming.observations ?? 0);
  const durationSec = (existing.durationSec ?? 0) + (incoming.durationSec ?? 0);
  return {
    ...newer,
    attempts: existing.attempts + incoming.attempts,
    observations: observations > 0 ? observations : undefined,
    durationSec: durationSec > 0 ? durationSec : undefined,
    note: newer.note ?? older.note,
    integration: newer.integration ?? older.integration,
  };
}

export function migrateLegacyEvidenceV1ToV3(raw: unknown): PracticeEvidenceV3 {
  const entries: Record<string, PracticeEvidenceEntryV3> = {};
  if (!isRecord(raw)) return emptyEvidenceV3();

  for (const [legacyPracticeId, rawEntry] of Object.entries(raw)) {
    if (!isRecord(rawEntry)) continue;
    const mapped = mapLegacyPracticeId(legacyPracticeId);
    if (!mapped || !mapped.taxonomyDomainId) continue;
    if (!getTaxonomyDomain(mapped.taxonomyDomainId)) continue;

    const practiceId = buildPracticeId(mapped.taxonomyDomainId, mapped.level, mapped.index);
    const level = LEVELS.includes(rawEntry.level as PracticeLevel)
      ? (rawEntry.level as PracticeLevel)
      : mapped.level;

    const entry = sanitizeEvidenceEntryV3(
      {
        ...rawEntry,
        practiceId,
        domainId: mapped.taxonomyDomainId,
        level,
        source: "v1-migration",
      },
      practiceId,
    );
    if (!entry) continue;

    const existing = entries[practiceId];
    entries[practiceId] = existing ? mergeEvidenceEntries(existing, entry) : entry;
  }

  return { version: 3, updatedAt: new Date().toISOString(), entries };
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    return null;
  }
  return null;
}

function safeParse(raw: string): unknown | undefined {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function readEvidenceV3(): PracticeEvidenceV3 {
  const storage = getStorage();
  if (!storage) return emptyEvidenceV3();

  const rawV3 = storage.getItem(EVIDENCE_V3_STORAGE_KEY);
  if (rawV3) {
    const parsed = safeParse(rawV3);
    if (parsed !== undefined) return sanitizeEvidenceV3(parsed);
  }

  const rawV1 = storage.getItem(LEGACY_EVIDENCE_V1_STORAGE_KEY);
  if (rawV1) {
    const parsed = safeParse(rawV1);
    if (parsed !== undefined) {
      const migrated = migrateLegacyEvidenceV1ToV3(parsed);
      writeEvidenceV3(migrated);
      return migrated;
    }
  }

  return emptyEvidenceV3();
}

export function writeEvidenceV3(store: PracticeEvidenceV3): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const safe = sanitizeEvidenceV3(store);
    storage.setItem(
      EVIDENCE_V3_STORAGE_KEY,
      JSON.stringify({ ...safe, updatedAt: new Date().toISOString() }),
    );
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(PRACTICE_EVIDENCE_EVENT));
    }
  } catch {
    // Evidence is helpful, never a hard dependency.
  }
}

export function clearEvidenceV3(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(EVIDENCE_V3_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

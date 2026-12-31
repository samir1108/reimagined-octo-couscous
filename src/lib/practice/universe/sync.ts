import { supabase } from "@/lib/supabase";
import { readEvidenceV3, sanitizeEvidenceV3, writeEvidenceV3 } from "./storage";
import type {
  PracticeEvidenceEntryV3,
  PracticeEvidenceV3,
  PracticeLevel,
} from "./types";

const SYNC_FLAG = "VITE_PRACTICE_SYNC";
const TABLE = "practice_universe_evidence";

function envFlag(): Record<string, string | undefined> | undefined {
  try {
    return (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  } catch {
    return undefined;
  }
}

export function isPracticeSyncEnabled(): boolean {
  return envFlag()?.[SYNC_FLAG] === "true";
}

export function mergeEvidenceStores(
  local: PracticeEvidenceV3,
  remote: PracticeEvidenceV3,
): PracticeEvidenceV3 {
  const entries: Record<string, PracticeEvidenceEntryV3> = { ...local.entries };

  for (const [practiceId, remoteEntry] of Object.entries(remote.entries)) {
    const localEntry = entries[practiceId];
    if (!localEntry) {
      entries[practiceId] = remoteEntry;
      continue;
    }
    const localTime = Date.parse(localEntry.completedAt);
    const remoteTime = Date.parse(remoteEntry.completedAt);
    if (remoteTime > localTime) {
      entries[practiceId] = remoteEntry;
    } else if (remoteTime === localTime && remoteEntry.attempts > localEntry.attempts) {
      entries[practiceId] = remoteEntry;
    }
  }

  return sanitizeEvidenceV3({
    version: 3,
    updatedAt: new Date().toISOString(),
    entries,
  });
}

interface EvidenceTableClient {
  select: (columns: string) => {
    eq: (column: string, value: string) => Promise<{ data: unknown; error: unknown }>;
  };
  upsert: (rows: unknown[], options: { onConflict: string }) => Promise<{ error: unknown }>;
}

function evidenceTable(): EvidenceTableClient {
  return (supabase as unknown as { from: (table: string) => EvidenceTableClient }).from(TABLE);
}

interface PracticeEvidenceRow {
  practice_id: string;
  domain_id: string;
  level: PracticeLevel;
  completed_at: string;
  self_report: number;
  confidence: number;
  attempts: number;
  observations: number | null;
  note: string | null;
  integration: string | null;
  duration_sec: number | null;
  source: string | null;
}

function rowToEntry(row: PracticeEvidenceRow): PracticeEvidenceEntryV3 {
  return {
    practiceId: row.practice_id,
    domainId: row.domain_id,
    level: row.level,
    completedAt: row.completed_at,
    selfReport: row.self_report,
    confidence: row.confidence,
    attempts: row.attempts,
    observations: row.observations ?? undefined,
    note: row.note ?? undefined,
    integration: row.integration ?? undefined,
    durationSec: row.duration_sec ?? undefined,
    source: row.source === "v1-migration" ? "v1-migration" : "practice",
  };
}

function entryToRow(userId: string, entry: PracticeEvidenceEntryV3) {
  return {
    user_id: userId,
    practice_id: entry.practiceId,
    domain_id: entry.domainId,
    level: entry.level,
    completed_at: entry.completedAt,
    self_report: entry.selfReport,
    confidence: entry.confidence,
    attempts: entry.attempts,
    observations: entry.observations ?? null,
    note: entry.note ?? null,
    integration: entry.integration ?? null,
    duration_sec: entry.durationSec ?? null,
    source: entry.source === "v1-migration" ? "v1-migration" : "practice",
    updated_at: new Date().toISOString(),
  };
}

export async function pullPracticeEvidence(
  userId: string,
): Promise<PracticeEvidenceV3 | null> {
  try {
    const { data, error } = await evidenceTable().select("*").eq("user_id", userId);
    if (error) return null;
    const entries: Record<string, PracticeEvidenceEntryV3> = {};
    for (const row of (data ?? []) as PracticeEvidenceRow[]) {
      const entry = rowToEntry(row);
      entries[entry.practiceId] = entry;
    }
    return { version: 3, updatedAt: new Date().toISOString(), entries };
  } catch {
    return null;
  }
}

export async function pushPracticeEvidence(
  userId: string,
  evidence: PracticeEvidenceV3,
): Promise<boolean> {
  try {
    const rows = Object.values(evidence.entries).map((entry) => entryToRow(userId, entry));
    if (rows.length === 0) return true;
    const { error } = await evidenceTable().upsert(rows, { onConflict: "user_id,practice_id" });
    return !error;
  } catch {
    return false;
  }
}

export interface PracticeSyncResult {
  ok: boolean;
  merged: PracticeEvidenceV3;
  pushed: boolean;
  error?: string;
}

export async function syncPracticeEvidence(userId: string): Promise<PracticeSyncResult> {
  const local = readEvidenceV3();
  const remote = await pullPracticeEvidence(userId);
  if (!remote) {
    return { ok: false, merged: local, pushed: false, error: "Could not read remote evidence" };
  }
  const merged = mergeEvidenceStores(local, remote);
  writeEvidenceV3(merged);
  const pushed = await pushPracticeEvidence(userId, merged);
  return pushed
    ? { ok: true, merged, pushed }
    : { ok: false, merged, pushed: false, error: "Could not push evidence" };
}

export async function syncCurrentUserPracticeEvidence(): Promise<PracticeSyncResult | null> {
  if (!isPracticeSyncEnabled()) return null;
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return null;
    return await syncPracticeEvidence(userId);
  } catch {
    return null;
  }
}

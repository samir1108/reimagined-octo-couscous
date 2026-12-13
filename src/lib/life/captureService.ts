// ============================================================
// LifeCaptureService — unified, frictionless capture.
// The user never chooses a category before writing. The kind is a
// light *hint* that shapes analysis, not a required field.
// ============================================================

import { supabase } from "@/lib/supabase";
import type { LifeCaptureKind } from "./types";
import { ingestJournalEntry } from "@/lib/intelligence/journalIngest";
import { track } from "@/lib/observability";

export interface CaptureInput {
  content: string;
  title?: string;
  kind?: LifeCaptureKind;
  mood?: string | null;
  threadId?: string | null;
  sourceChannel?: "text" | "voice" | "quick";
  audioPath?: string;
  durationMs?: number;
  /**
   * Back-date a capture (calendar view: the user writes about a past day).
   * Stored verbatim in created_at — the original text is never rewritten.
   */
  createdAt?: string;
}

export interface CapturedEntry {
  id: string;
  content: string;
  title: string | null;
  entry_kind: LifeCaptureKind;
  analysis_status: string;
  created_at: string;
}

/**
 * Schema capability probe. The LIFE migration (20261202120000_life_v1.sql) is
 * optional at runtime: if it has not been applied yet, LIFE still captures
 * into the base journal_entries table and simply reports that the intelligence
 * layer is unavailable — instead of failing to save the user's words.
 */
let schemaCache: { rich: boolean; checkedAt: number } | null = null;
const SCHEMA_TTL_MS = 60_000;

async function lifeSchema(): Promise<{ rich: boolean }> {
  if (schemaCache && Date.now() - schemaCache.checkedAt < SCHEMA_TTL_MS) return { rich: schemaCache.rich };
  let rich = true;
  try {
    const { error } = await supabase.from("journal_entries").select("entry_kind").limit(1);
    if (error) rich = false;
  } catch {
    rich = false;
  }
  schemaCache = { rich, checkedAt: Date.now() };
  return { rich };
}

/** Persist a capture. The original text is stored verbatim and never edited. */
export async function captureEntry(input: CaptureInput): Promise<CapturedEntry> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error("Not authenticated");
  const userId = userData.user.id;

  const content = input.content.trim();
  if (!content) throw new Error("Nothing to capture");

  const { rich } = await lifeSchema();

  const base: Record<string, unknown> = {
    user_id: userId,
    title: input.title?.trim() || null,
    content,
    mood: input.mood ?? null,
  };
  if (input.createdAt) base.created_at = input.createdAt;

  // The two insert shapes differ per branch, so keep the result loosely typed
  // instead of letting the Supabase parser narrow it into an unusable union.
  let rowData: unknown = null;
  let rowError: unknown = null;
  {
    const result = await supabase
      .from("journal_entries")
      .insert(
        rich
          ? {
              ...base,
              entry_kind: input.kind ?? "text",
              source_channel: input.sourceChannel ?? "text",
              audio_path: input.audioPath ?? null,
              duration_ms: input.durationMs ?? null,
              analysis_status: "pending",
            }
          : base,
      )
      .select(
        rich
          ? "id, content, title, entry_kind, analysis_status, created_at"
          : "id, content, title, created_at",
      )
      .single();
    rowData = result.data;
    rowError = result.error;
  }

  // The migration may have landed between the probe and the insert.
  if (rowError && rich) {
    schemaCache = { rich: false, checkedAt: Date.now() };
    const retry = await supabase
      .from("journal_entries")
      .insert(base)
      .select("id, content, title, created_at")
      .single();
    rowData = retry.data;
    rowError = retry.error;
  }

  if (rowError) throw rowError;
  const row = rowData as Partial<CapturedEntry> & { created_at: string };

  // The entry is evidence the moment it lands. Fold its lexicon signals into
  // the Twin so the next sitting reads what was written, not only the taps.
  // Fire-and-forget: a capture must never block on the snapshot write.
  track("journal_saved", { kind: input.kind ?? "text" });
  void ingestJournalEntry(supabase, userId, content, input.createdAt ?? row.created_at ?? undefined);

  return {
    id: row.id as string,
    content: row.content as string,
    title: row.title ?? null,
    entry_kind: (row.entry_kind as LifeCaptureKind) ?? "text",
    analysis_status: (row.analysis_status as string) ?? "pending",
    created_at: row.created_at,
  };
}

/** Drafts autosave through the existing journal_drafts table. */
export async function saveDraft(content: string, kind: LifeCaptureKind): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return;
  const { rich } = await lifeSchema();
  const patch: Record<string, unknown> = { content };
  if (rich) patch.kind = kind;
  await supabase
    .from("journal_drafts")
    .upsert({ user_id: userData.user.id, ...patch }, { onConflict: "user_id" });
}

export async function clearDraft(): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return;
  await supabase.from("journal_drafts").delete().eq("user_id", userData.user.id);
}

export async function loadDraft(): Promise<{ content: string; kind: LifeCaptureKind } | null> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return null;
  const { rich } = await lifeSchema();
  const result = await supabase
    .from("journal_drafts")
    .select(rich ? "content, kind" : "content")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  const row = result.data as unknown as { content: string; kind?: LifeCaptureKind } | null;
  if (!row) return null;
  return { content: row.content, kind: row.kind ?? "text" };
}

/** Mark an entry as analyzed / opted out. */
export async function setAnalysisStatus(
  entryId: string,
  status: "pending" | "analyzing" | "complete" | "failed" | "opted_out",
): Promise<void> {
  const { rich } = await lifeSchema();
  if (!rich) return;
  await supabase
    .from("journal_entries")
    .update({ analysis_status: status })
    .eq("id", entryId);
}

export async function getConsent(): Promise<LifeConsentShape & { schemaReady: boolean }> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return { ...defaultConsentShape(), schemaReady: true };
  const { data, error } = await supabase
    .from("life_consent")
    .select("*")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (error || !data) return { ...defaultConsentShape(), schemaReady: false };
  return { ...(data as LifeConsentShape), schemaReady: true };
}

function defaultConsentShape(): LifeConsentShape {
  return {
    analysisEnabled: true,
    voiceTranscription: true,
    graphEnabled: true,
    retentionDays: null,
  };
}

type LifeConsentShape = {
  analysisEnabled: boolean;
  voiceTranscription: boolean;
  graphEnabled: boolean;
  retentionDays: number | null;
};

export async function updateConsent(patch: Partial<LifeConsentShape>): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error("Not authenticated");
  const userId = userData.user.id;
  const { data: existing, error } = await supabase
    .from("life_consent")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  // The consent table may not exist yet — surface that rather than silently
  // pretending the preference was stored.
  if (error && !existing) {
    const missing = /life_consent|schema cache|does not exist/i.test(String(error.message));
    if (missing) throw new Error("LIFE_MIGRATION_REQUIRED");
  }

  if (existing) {
    await supabase.from("life_consent").update(patch).eq("user_id", userId);
  } else {
    await supabase.from("life_consent").insert({ user_id: userId, ...patch });
  }
}

/** Recent captures, newest first — used by home / diary / timeline. */
export async function listEntries(limit = 60, kind?: LifeCaptureKind) {
  const { rich } = await lifeSchema();
  const columns = rich
    ? "id, title, content, entry_kind, analysis_status, mood, source_channel, duration_ms, created_at"
    : "id, title, content, mood, created_at";
  let query = supabase
    .from("journal_entries")
    .select(columns)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (kind && rich) query = query.eq("entry_kind", kind);
  const result = await query;
  if (result.error) throw result.error;
  const rows = (result.data ?? []) as unknown as Record<string, unknown>[];
  return rows.map((row) => ({
    id: row.id as string,
    title: (row.title as string | null) ?? null,
    content: (row.content as string) ?? "",
    entry_kind: (row.entry_kind as LifeCaptureKind) ?? "text",
    analysis_status: (row.analysis_status as string) ?? "pending",
    mood: (row.mood as string | null) ?? null,
    source_channel: (row.source_channel as string | null) ?? null,
    duration_ms: (row.duration_ms as number | null) ?? null,
    created_at: row.created_at as string,
  })) as LifeEntryRow[];
}

export interface LifeEntryRow {
  id: string;
  title: string | null;
  content: string;
  entry_kind: LifeCaptureKind;
  analysis_status: string;
  mood: string | null;
  source_channel: string | null;
  duration_ms: number | null;
  created_at: string;
}
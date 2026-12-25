/**
 * dreams/store.ts — persist the dream log in `dream_entries` (existing table).
 *
 * Live schema: id, user_id, dream_date, content, emotions[], symbols[],
 * ai_decoded_theme, ai_analysis jsonb, samskara_links[], lucidity_level,
 * vividness, created_at, updated_at. Our structured analysis lives in
 * `ai_analysis` (title, category, chakra, loopHints, reflectionPrompt).
 */

import {
  analyzeDream,
  CHAKRA_DREAMS,
  DREAM_CATEGORIES,
  type ChakraId,
  type DreamAnalysis,
  type DreamCategoryId,
  type DreamEntry,
  type DreamInput,
} from "./dreams";

export interface DreamStoreClient {
  from(table: string): {
    insert(rows: Record<string, unknown>[]): PromiseLike<{ error: { message: string } | null }>;
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options: { ascending: boolean }): {
          limit(count: number): PromiseLike<{ data: DreamRow[] | null; error: { message: string } | null }>;
        };
      };
    };
    delete(): {
      eq(column: string, value: string): {
        eq(column: string, value: string): PromiseLike<{ error: { message: string } | null }>;
      };
    };
  };
}

export interface DreamAiAnalysis {
  title?: string;
  category?: DreamCategoryId;
  chakra?: ChakraId | null;
  loopHints?: Array<{ loop: string; label: string }>;
  reflectionPrompt?: string;
  lucidity?: number;
  vividness?: number;
}

export interface DreamRow {
  id: string;
  dream_date?: string | null;
  content?: string | null;
  emotions?: string[] | null;
  symbols?: string[] | null;
  ai_decoded_theme?: string | null;
  ai_analysis?: DreamAiAnalysis | null;
  samskara_links?: string[] | null;
  lucidity_level?: number | null;
  vividness?: number | null;
  created_at?: string | null;
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `dream-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function rowToEntry(row: DreamRow): DreamEntry {
  const ai = row.ai_analysis ?? {};
  const narrative = row.content ?? "";
  const base = analyzeDream({
    title: ai.title ?? "",
    narrative,
    lucidity: row.lucidity_level ?? ai.lucidity ?? 0,
    vividness: row.vividness ?? ai.vividness ?? 3,
    emotions: row.emotions ?? [],
  });
  const category = (ai.category && DREAM_CATEGORIES.some((c) => c.id === ai.category) ? ai.category : base.category) as DreamCategoryId;
  const categoryLabel = DREAM_CATEGORIES.find((c) => c.id === category)?.label ?? base.categoryLabel;
  const chakra = ai.chakra !== undefined ? ai.chakra : base.chakra;
  const chakraMeta = chakra ? CHAKRA_DREAMS.find((c) => c.id === chakra) : undefined;
  return {
    ...base,
    category,
    categoryLabel,
    chakra,
    chakraLabel: chakraMeta?.label ?? (chakra ? base.chakraLabel : null),
    chakraTheme: chakraMeta?.theme ?? (chakra ? base.chakraTheme : null),
    symbols: Array.isArray(row.symbols) && row.symbols.length > 0 ? row.symbols : base.symbols,
    loopHints: Array.isArray(ai.loopHints) && ai.loopHints.length > 0 ? ai.loopHints : base.loopHints,
    reflectionPrompt: ai.reflectionPrompt ?? base.reflectionPrompt,
    id: row.id,
    at: row.created_at ?? row.dream_date ?? new Date().toISOString(),
    title: (ai.title ?? "").trim() || "Untitled dream",
    narrative,
    emotions: Array.isArray(row.emotions) ? row.emotions : [],
    createdAt: row.created_at ?? undefined,
  };
}

export interface SaveDreamResult {
  entry: DreamEntry | null;
  reason?: string;
}

/** Analyse + save one dream. Returns the analysed entry, or null + reason. */
export async function saveDreamEntry(
  client: unknown,
  userId: string,
  input: DreamInput,
): Promise<SaveDreamResult> {
  if (!userId) return { entry: null, reason: "no user" };
  const narrative = (input.narrative ?? "").trim();
  if (narrative.length < 3) return { entry: null, reason: "write a few words about the dream first" };

  const analysis: DreamAnalysis = analyzeDream({ ...input, narrative });
  const id = newId();
  const at = input.at ?? new Date().toISOString();
  const title = (input.title ?? "").trim() || "Untitled dream";
  const emotions = input.emotions ?? [];
  const ai: DreamAiAnalysis = {
    title,
    category: analysis.category,
    chakra: analysis.chakra,
    loopHints: analysis.loopHints,
    reflectionPrompt: analysis.reflectionPrompt,
    lucidity: analysis.lucidity,
    vividness: analysis.vividness,
  };

  const store = client as DreamStoreClient;
  try {
    const { error } = await store.from("dream_entries").insert([
      {
        id,
        user_id: userId,
        dream_date: at.slice(0, 10),
        content: narrative,
        emotions,
        symbols: analysis.symbols,
        ai_decoded_theme: analysis.categoryLabel,
        ai_analysis: ai,
        samskara_links: analysis.loopHints.map((hint) => hint.loop),
        lucidity_level: analysis.lucidity,
        vividness: analysis.vividness,
        created_at: at,
        updated_at: at,
      },
    ]);
    if (error) return { entry: null, reason: error.message };
    return {
      entry: {
        ...analysis,
        id,
        at,
        title,
        narrative,
        emotions,
        createdAt: at,
      },
    };
  } catch (e) {
    return { entry: null, reason: (e as Error).message };
  }
}

/** Read the reader's dream log newest first. Empty on any failure. */
export async function listDreamEntries(client: unknown, userId: string, limit = 100): Promise<DreamEntry[]> {
  if (!userId) return [];
  const store = client as DreamStoreClient;
  try {
    const { data, error } = await store
      .from("dream_entries")
      .select("id, dream_date, content, emotions, symbols, ai_decoded_theme, ai_analysis, samskara_links, lucidity_level, vividness, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(Math.max(1, Math.min(300, Math.round(limit))));
    if (error || !Array.isArray(data)) return [];
    return data.map(rowToEntry);
  } catch {
    return [];
  }
}

export async function deleteDreamEntry(client: unknown, userId: string, id: string): Promise<boolean> {
  if (!userId || !id) return false;
  const store = client as DreamStoreClient;
  try {
    const { error } = await store.from("dream_entries").delete().eq("user_id", userId).eq("id", id);
    return !error;
  } catch {
    return false;
  }
}

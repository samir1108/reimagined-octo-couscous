/**
 * CLIENT-SIDE LONG-TERM MEMORY — buildLongTermMemoryBlock
 * ============================================================
 * Calls the memory-engine edge function (action "build-block"). The legacy
 * standalone names (build-long-term-memory / embed-memory / recall-memory)
 * have no function source in this repo — every call to them 404'd — so all
 * three now route to the umbrella actions.
 * Used to inject felt-continuity memory into every engine call.
 */

import { supabase } from '@/lib/supabase';

export interface MemoryBlockOptions {
  userId: string;
  queryText: string;
  activeLoops: string[];
  minDaysAgo?: number;
  matchCount?: number;
}

/**
 * Build the long-term memory block for injection into AI prompts.
 * Returns markdown-formatted memory context.
 */
export async function buildLongTermMemoryBlock(options: MemoryBlockOptions): Promise<string> {
  const { data, error } = await supabase.functions.invoke('memory-engine', {
    body: { action: 'build-block', ...options },
  });

  if (error) {
    console.warn('[buildLongTermMemoryBlock] Edge function error:', error);
    return '';
  }

  if (!data?.ok) {
    console.warn('[buildLongTermMemoryBlock] Request failed:', data?.error);
    return '';
  }

  return data.memoryBlock || '';
}

/**
 * Embed text into the long-term store via memory-engine (action "embed").
 *
 * The umbrella persists the vector server-side and returns only {ok} — it
 * does not hand the vector back. The return stays `number[] | null` for
 * signature compatibility and is null in practice (the legacy function this
 * replaced never existed in source either, so this always returned null);
 * the value of the call is the persisted row, not a returned embedding.
 */
export async function embedText(text: string): Promise<number[] | null> {
  if (!text || !text.trim()) return null;
  const { error } = await supabase.functions.invoke('memory-engine', {
    body: { action: 'embed', content: text, sourceType: 'session_step' },
  });

  if (error) {
    console.warn('[embedText] Failed:', error);
    return null;
  }

  return null;
}

/**
 * Recall memories via memory-engine (action "recall").
 *
 * The umbrella expects {query, limit, minImportance}; minDaysAgo/sourceTypes
 * have no equivalent there and are not forwarded.
 */
export async function recallMemory(
  userId: string,
  queryText: string,
  options: { matchCount?: number; minDaysAgo?: number; sourceTypes?: string[] } = {}
): Promise<any[]> {
  void userId;
  const { data, error } = await supabase.functions.invoke('memory-engine', {
    body: { action: 'recall', query: queryText, limit: options.matchCount ?? 10 },
  });

  if (error || !data?.memories) {
    console.warn('[recallMemory] Failed:', error);
    return [];
  }

  return data.memories;
}
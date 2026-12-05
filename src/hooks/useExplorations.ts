// GUIDE V12 — exploration persistence.
// Reuses the Journal V12 shared data model (journal_explorations /
// journal_exploration_messages / journal_observations / journal_insights) —
// no duplicate tables, no backend changes. RLS keeps every row user-owned.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type {
  ExplorationFamily,
  JournalExploration,
  JournalExplorationMessage,
  JournalInsight,
  JournalObservation,
} from "@/types/journal";

const TABLE = {
  explorations: "journal_explorations",
  messages: "journal_exploration_messages",
  insights: "journal_insights",
  observations: "journal_observations",
} as const;

async function currentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Not authenticated");
  return data.user.id;
}

/** True when the remote schema has not yet received the richness migration. */
function isMissingRichnessColumn(error: unknown): boolean {
  const message = String((error as { message?: string })?.message ?? error ?? "");
  return /master_id|metadata|column .* does not exist|schema cache/i.test(message);
}

/** Recent explorations, newest first — feeds "Continue exploration" + history. */
export function useExplorations(userId?: string, limit = 20) {
  return useQuery<JournalExploration[]>({
    queryKey: ["guide", "explorations", userId ?? "me", limit],
    queryFn: async () => {
      let uid = userId;
      if (!uid) uid = await currentUserId().catch(() => null);
      if (!uid) return [];
      const { data, error } = await (supabase.from as any)(TABLE.explorations)
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as JournalExploration[];
    },
    staleTime: 30_000,
  });
}

/** Messages of one exploration (for resuming a paused session). */
export function useExplorationMessages(explorationId: string | null) {
  return useQuery<JournalExplorationMessage[]>({
    queryKey: ["guide", "exploration-messages", explorationId],
    queryFn: async () => {
      if (!explorationId) return [];
      const { data, error } = await (supabase.from as any)(TABLE.messages)
        .select("*")
        .eq("exploration_id", explorationId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data || []) as JournalExplorationMessage[];
    },
    enabled: !!explorationId,
    staleTime: 10_000,
  });
}

export function useStartExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      methodId: string;
      methodFamily: string;
      title: string;
      source?: "entry" | "insight" | "free";
      entryId?: string | null;
      masterId?: string | null;
      metadata?: Record<string, unknown>;
    }): Promise<JournalExploration> => {
      const uid = await currentUserId();
      const base = {
        user_id: uid,
        method_id: params.methodId,
        method_family: params.methodFamily,
        title: params.title,
        status: "active",
        source: params.source ?? "free",
        entry_id: params.entryId ?? null,
      };
      let { data, error } = await (supabase.from as any)(TABLE.explorations)
        .insert({
          ...base,
          master_id: params.masterId ?? null,
          metadata: params.metadata ?? {},
        })
        .select()
        .single();

      // Deploy-safe: if the richness migration has not reached this database,
      // the exploration still starts instead of silently failing.
      if (error && isMissingRichnessColumn(error)) {
        ({ data, error } = await (supabase.from as any)(TABLE.explorations)
          .insert(base)
          .select()
          .single());
      }
      if (error) throw error;

      // If this exploration grew out of a Journal entry, remember the link.
      if (params.entryId && (data as JournalExploration)?.id) {
        try {
          await (supabase.from as any)("journal_connections").insert({
            user_id: uid,
            from_type: "exploration",
            from_id: (data as JournalExploration).id,
            to_type: "entry",
            to_id: params.entryId,
            relation: "triggered_by",
            confidence: 1,
            explanation: "This exploration began from the entry.",
            provenance: "user",
            user_state: "confirmed",
          });
        } catch {
          /* non-fatal */
        }
      }

      return data as JournalExploration;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guide", "explorations"] }),
  });
}

export function useAppendExplorationMessage() {
  return useMutation({
    mutationFn: async (params: {
      explorationId: string;
      role: "user" | "assistant" | "system";
      content: string;
      metadata?: Record<string, unknown>;
    }) => {
      const { error } = await (supabase.from as any)(TABLE.messages).insert({
        exploration_id: params.explorationId,
        role: params.role,
        content: params.content,
        metadata: params.metadata ?? {},
      });
      if (error) throw error;
    },
  });
}

export function useCompleteExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { explorationId: string; summary: string; metadata?: Record<string, unknown> }) => {
      const patch: Record<string, unknown> = { status: "complete", summary: params.summary };
      if (params.metadata) patch.metadata = params.metadata;
      let { error } = await (supabase.from as any)(TABLE.explorations)
        .update(patch)
        .eq("id", params.explorationId);
      if (error && isMissingRichnessColumn(error)) {
        ({ error } = await (supabase.from as any)(TABLE.explorations)
          .update({ status: "complete", summary: params.summary })
          .eq("id", params.explorationId));
      }
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guide", "explorations"] }),
  });
}

/** Persist adaptive progress so a paused exploration can be resumed exactly. */
export function useUpdateExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      explorationId: string;
      status?: "active" | "complete" | "abandoned";
      summary?: string;
      metadata?: Record<string, unknown>;
      masterId?: string | null;
    }) => {
      const patch: Record<string, unknown> = {};
      if (params.status) patch.status = params.status;
      if (params.summary != null) patch.summary = params.summary;
      if (params.metadata) patch.metadata = params.metadata;
      if (params.masterId !== undefined) patch.master_id = params.masterId;
      if (Object.keys(patch).length === 0) return;
      let { error } = await (supabase.from as any)(TABLE.explorations)
        .update(patch)
        .eq("id", params.explorationId);
      if (error && (params.metadata || params.masterId !== undefined) && isMissingRichnessColumn(error)) {
        const fallback = { ...patch };
        delete fallback.metadata;
        delete fallback.master_id;
        if (Object.keys(fallback).length === 0) return;
        ({ error } = await (supabase.from as any)(TABLE.explorations)
          .update(fallback)
          .eq("id", params.explorationId));
      }
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guide", "explorations"] }),
  });
}

export function useAbandonExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { explorationId: string }) => {
      const { error } = await (supabase.from as any)(TABLE.explorations)
        .update({ status: "abandoned" })
        .eq("id", params.explorationId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guide", "explorations"] }),
  });
}

/** Save an insight to the Journal (explicit user consent required by the UI). */
export function useSaveInsight() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      statement: string;
      explanation: string;
      carry?: string;
      explorationId?: string;
      supportingEntryIds?: string[];
    }): Promise<JournalInsight> => {
      const uid = await currentUserId();
      const { data, error } = await (supabase.from as any)(TABLE.insights)
        .insert({
          user_id: uid,
          statement: params.statement,
          explanation: params.carry
            ? `${params.explanation}\n\nSomething to observe: ${params.carry}`
            : params.explanation,
          supporting_entry_ids: params.supportingEntryIds ?? [],
          entry_count: Math.max(1, params.supportingEntryIds?.length ?? 0),
          status: "active",
        })
        .select()
        .single();
      if (error) throw error;

      // Link the discovery to the exploration that produced it, so the
      // Journal's knowledge graph can show how understanding evolved.
      if (params.explorationId) {
        try {
          await (supabase.from as any)("journal_connections").insert({
            user_id: uid,
            from_type: "insight",
            from_id: (data as JournalInsight).id,
            to_type: "exploration",
            to_id: params.explorationId,
            relation: "explored_through",
            confidence: 1,
            explanation: "Saved from this exploration.",
            provenance: "user",
            user_state: "confirmed",
          });
        } catch {
          /* non-fatal: the insight is already safe */
        }
      }

      return data as JournalInsight;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["guide", "insights"] });
      qc.invalidateQueries({ queryKey: ["journal"] });
    },
  });
}

/** Recent discoveries — feeds "Your recent discoveries" on the Guide home. */
export function useRecentInsights(userId?: string, limit = 5) {
  return useQuery<JournalInsight[]>({
    queryKey: ["guide", "insights", userId ?? "me", limit],
    queryFn: async () => {
      let uid = userId;
      if (!uid) uid = await currentUserId().catch(() => null);
      if (!uid) return [];
      const { data, error } = await (supabase.from as any)(TABLE.insights)
        .select("*")
        .eq("user_id", uid)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as JournalInsight[];
    },
    staleTime: 30_000,
  });
}

/** A single observation the user made during an exploration. */
export function useSaveObservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      text: string;
      explorationId?: string;
      methodId?: string;
      entryId?: string | null;
    }) => {
      const uid = await currentUserId();
      const { error } = await (supabase.from as any)(TABLE.observations).insert({
        user_id: uid,
        text: params.text,
        exploration_id: params.explorationId ?? null,
        method_id: params.methodId ?? null,
        entry_id: params.entryId ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["guide", "observations"] }),
  });
}

export { TABLE as GUIDE_JOURNAL_TABLES };
export type { ExplorationFamily };
// JOURNAL V12 — React Query hooks for the Living Journal data layer.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type {
  JournalDraft,
  JournalAnalysis,
  JournalSegment,
  JournalEmotionalSignal,
  JournalThought,
  JournalTheme,
  JournalConnection,
  JournalExploration,
  JournalExplorationMessage,
  JournalInsight,
  JournalObservation,
  JournalUserFeedback,
  ExplorationSuggestion,
} from "@/types/journal";

// ================================================================
// DRAFT AUTOSAVE
// ================================================================

export function useJournalDraft() {
  return useQuery<JournalDraft | null>({
    queryKey: ["journal-draft"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_drafts")
        .select("*")
        .maybeSingle();
      if (error) throw error;
      return data as JournalDraft | null;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useSaveJournalDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { title?: string; content: string; mood?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("journal_drafts")
        .upsert({
          user_id: user.id,
          title: params.title || null,
          content: params.content,
          mood: params.mood || null,
        }, { onConflict: "user_id" })
        .select()
        .single();
      if (error) throw error;
      return data as JournalDraft;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-draft"] }),
  });
}

export function useClearJournalDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from("journal_drafts").delete().eq("user_id", user.id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-draft"] }),
  });
}

// ================================================================
// ANALYSIS (trigger + fetch)
// ================================================================

/**
 * All emotional signals for the signed-in user (aggregate pages).
 * The per-entry hook above stays scoped to one entry; this one powers
 * the longitudinal Emotional Landscape.
 */
export function useAllJournalEmotionalSignals() {
  return useQuery<JournalEmotionalSignal[]>({
    queryKey: ["journal-emotions", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_emotional_signals")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw error;
      return (data || []) as JournalEmotionalSignal[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

/** All thought patterns for the signed-in user (aggregate pages). */
export function useAllJournalThoughts() {
  return useQuery<JournalThought[]>({
    queryKey: ["journal-thoughts", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_thoughts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw error;
      return (data || []) as JournalThought[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useJournalAnalysis(entryId: string | null) {
  return useQuery<JournalAnalysis | null>({
    queryKey: ["journal-analysis", entryId],
    enabled: !!entryId,
    queryFn: async () => {
      if (!entryId) return null;
      const { data, error } = await supabase
        .from("journal_analyses")
        .select("*")
        .eq("entry_id", entryId)
        .maybeSingle();
      if (error) throw error;
      return data as JournalAnalysis | null;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useTriggerJournalAnalysis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { entryId: string; title?: string; content: string; mood?: string }) => {
      const { data, error } = await supabase.functions.invoke("specialized-practices", {
        body: { action: "journal-analyze", entryId: params.entryId, title: params.title, content: params.content, mood: params.mood },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["journal-analysis", vars.entryId] });
      qc.invalidateQueries({ queryKey: ["journal-segments", vars.entryId] });
      qc.invalidateQueries({ queryKey: ["journal-emotions", vars.entryId] });
      qc.invalidateQueries({ queryKey: ["journal-thoughts", vars.entryId] });
      qc.invalidateQueries({ queryKey: ["journal-themes"] });
    },
  });
}

// ================================================================
// SEGMENTS
// ================================================================

export function useJournalSegments(entryId: string | null) {
  return useQuery<JournalSegment[]>({
    queryKey: ["journal-segments", entryId],
    enabled: !!entryId,
    queryFn: async () => {
      if (!entryId) return [];
      const { data, error } = await supabase
        .from("journal_segments")
        .select("*")
        .eq("entry_id", entryId)
        .order("position");
      if (error) throw error;
      return (data || []) as JournalSegment[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

// ================================================================
// EMOTIONAL SIGNALS
// ================================================================

export function useJournalEmotionalSignals(entryId: string | null) {
  return useQuery<JournalEmotionalSignal[]>({
    queryKey: ["journal-emotions", entryId],
    enabled: !!entryId,
    queryFn: async () => {
      if (!entryId) return [];
      const { data, error } = await supabase
        .from("journal_emotional_signals")
        .select("*")
        .eq("entry_id", entryId)
        .order("created_at");
      if (error) throw error;
      return (data || []) as JournalEmotionalSignal[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useUpdateEmotionalSignalFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; user_state: "confirmed" | "corrected" | "dismissed"; user_correction?: string }) => {
      const { error } = await supabase
        .from("journal_emotional_signals")
        .update({ user_state: params.user_state, user_correction: params.user_correction || null })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal-emotions"] });
      qc.invalidateQueries({ queryKey: ["journal-feedback"] });
    },
  });
}

// ================================================================
// THOUGHTS
// ================================================================

export function useJournalThoughts(entryId: string | null) {
  return useQuery<JournalThought[]>({
    queryKey: ["journal-thoughts", entryId],
    enabled: !!entryId,
    queryFn: async () => {
      if (!entryId) return [];
      const { data, error } = await supabase
        .from("journal_thoughts")
        .select("*")
        .eq("entry_id", entryId)
        .order("created_at");
      if (error) throw error;
      return (data || []) as JournalThought[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useUpdateThoughtFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; user_state: "confirmed" | "corrected" | "dismissed"; user_correction?: string }) => {
      const { error } = await supabase
        .from("journal_thoughts")
        .update({ user_state: params.user_state, user_correction: params.user_correction || null })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal-thoughts"] });
      qc.invalidateQueries({ queryKey: ["journal-feedback"] });
    },
  });
}

// ================================================================
// THEMES
// ================================================================

export function useJournalThemes() {
  return useQuery<JournalTheme[]>({
    queryKey: ["journal-themes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_themes")
        .select("*")
        .order("entry_count", { ascending: false });
      if (error) throw error;
      return (data || []) as JournalTheme[];
    },
    staleTime: 1000 * 60 * 30,
  });
}

export function useJournalThemeBySlug(slug: string | null) {
  return useQuery<JournalTheme | null>({
    queryKey: ["journal-theme", slug],
    enabled: !!slug,
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from("journal_themes")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data as JournalTheme | null;
    },
    staleTime: 1000 * 60 * 30,
  });
}

export function useUpdateThemeFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; user_state: "confirmed" | "dismissed" }) => {
      const { error } = await supabase
        .from("journal_themes")
        .update({ user_state: params.user_state })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-themes"] }),
  });
}

/** Entry ↔ theme links (join table), used by the knowledge graph. */
export interface JournalEntryThemeLink {
  entry_id: string;
  theme_id: string;
  confidence: number;
}

export function useJournalEntryThemes() {
  return useQuery<JournalEntryThemeLink[]>({
    queryKey: ["journal-entry-themes", "all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("journal_entry_themes")
        .select("entry_id, theme_id, confidence")
        .limit(1000);
      if (error) throw error;
      return (data || []) as JournalEntryThemeLink[];
    },
    staleTime: 1000 * 60 * 30,
  });
}

// ================================================================
// CONNECTIONS
// ================================================================

export function useJournalConnections(entryId?: string | null) {
  return useQuery<JournalConnection[]>({
    queryKey: ["journal-connections", entryId ?? "all"],
    queryFn: async () => {
      let query = supabase
        .from("journal_connections")
        .select("*")
        .order("created_at", { ascending: false });
      if (entryId) {
        query = query.or(`from_type.eq.entry,from_id.eq.${entryId},to_type.eq.entry,to_id.eq.${entryId}`);
      }
      const { data, error } = await query.limit(50);
      if (error) throw error;
      return (data || []) as JournalConnection[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useUpdateConnectionFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; user_state: "confirmed" | "dismissed" }) => {
      const { error } = await supabase
        .from("journal_connections")
        .update({ user_state: params.user_state })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-connections"] }),
  });
}

// ================================================================
// EXPLORATIONS + MESSAGES (Inner Explorer)
// ================================================================

export function useJournalExplorations(entryId?: string | null) {
  return useQuery<JournalExploration[]>({
    queryKey: ["journal-explorations", entryId ?? "all"],
    queryFn: async () => {
      let query = supabase
        .from("journal_explorations")
        .select("*")
        .order("created_at", { ascending: false });
      if (entryId) query = query.eq("entry_id", entryId);
      const { data, error } = await query.limit(30);
      if (error) throw error;
      return (data || []) as JournalExploration[];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useExplorationMessages(explorationId: string | null) {
  return useQuery<JournalExplorationMessage[]>({
    queryKey: ["journal-exploration-messages", explorationId],
    enabled: !!explorationId,
    queryFn: async () => {
      if (!explorationId) return [];
      const { data, error } = await supabase
        .from("journal_exploration_messages")
        .select("*")
        .eq("exploration_id", explorationId)
        .order("created_at");
      if (error) throw error;
      return (data || []) as JournalExplorationMessage[];
    },
    staleTime: 1000 * 30,
  });
}

export function useStartExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { methodId: string; methodFamily: string; title: string; entryId?: string; themeId?: string; source?: "entry" | "insight" | "free" }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("journal_explorations")
        .insert({
          user_id: user.id,
          entry_id: params.entryId || null,
          theme_id: params.themeId || null,
          method_id: params.methodId,
          method_family: params.methodFamily,
          title: params.title,
          status: "active",
          source: params.source || "entry",
        })
        .select()
        .single();
      if (error) throw error;
      return data as JournalExploration;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal-explorations"] });
    },
  });
}

export function useExploreMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { explorationId: string; methodId: string; message: string; history?: Array<{ role: string; content: string }> }) => {
      const { data, error } = await supabase.functions.invoke("specialized-practices", {
        body: {
          action: "journal-explore",
          explorationId: params.explorationId,
          methodId: params.methodId,
          message: params.message,
          history: params.history,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["journal-exploration-messages", vars.explorationId] });
    },
  });
}

export function useCompleteExploration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; summary: string }) => {
      const { error } = await supabase
        .from("journal_explorations")
        .update({ status: "complete", summary: params.summary })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-explorations"] }),
  });
}

/**
 * Mark still-active explorations (other than the given one) as abandoned so
 * the session list stays honest when the user moves on mid-exploration.
 */
export function useAbandonActiveExplorations() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params?: { exceptId?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      let query = supabase
        .from("journal_explorations")
        .update({ status: "abandoned" })
        .eq("user_id", user.id)
        .eq("status", "active");
      if (params?.exceptId) query = query.neq("id", params.exceptId);
      await query;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-explorations"] }),
  });
}

// ================================================================
// INSIGHTS
// ================================================================

export function useJournalInsights(status?: "active") {
  return useQuery<JournalInsight[]>({
    queryKey: ["journal-insights", status ?? "all"],
    queryFn: async () => {
      let query = supabase
        .from("journal_insights")
        .select("*")
        .order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as JournalInsight[];
    },
    staleTime: 1000 * 60 * 30,
  });
}

export function useTriggerInsightsSynthesis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params?: { themeSlug?: string }) => {
      const { data, error } = await supabase.functions.invoke("specialized-practices", {
        body: { action: "journal-insights", themeSlug: params?.themeSlug },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-insights"] }),
  });
}

export function useUpdateInsightFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; status: "confirmed" | "dismissed" }) => {
      const { error } = await supabase
        .from("journal_insights")
        .update({ status: params.status })
        .eq("id", params.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-insights"] }),
  });
}

// ================================================================
// OBSERVATIONS
// ================================================================

export function useJournalObservations(entryId?: string | null) {
  return useQuery<JournalObservation[]>({
    queryKey: ["journal-observations", entryId ?? "all"],
    queryFn: async () => {
      let query = supabase
        .from("journal_observations")
        .select("*")
        .order("created_at", { ascending: false });
      if (entryId) query = query.eq("entry_id", entryId);
      const { data, error } = await query.limit(50);
      if (error) throw error;
      return (data || []) as JournalObservation[];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useAddObservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { text: string; entryId?: string; explorationId?: string; methodId?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("journal_observations")
        .insert({
          user_id: user.id,
          entry_id: params.entryId || null,
          exploration_id: params.explorationId || null,
          method_id: params.methodId || null,
          text: params.text,
        })
        .select()
        .single();
      if (error) throw error;
      return data as JournalObservation;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journal-observations"] }),
  });
}

// ================================================================
// USER FEEDBACK (generic)
// ================================================================

export function useJournalFeedback(targetType: string, targetId: string | null) {
  return useQuery<JournalUserFeedback | null>({
    queryKey: ["journal-feedback", targetType, targetId],
    enabled: !!targetId,
    queryFn: async () => {
      if (!targetId) return null;
      const { data, error } = await supabase
        .from("journal_user_feedback")
        .select("*")
        .eq("target_type", targetType)
        .eq("target_id", targetId)
        .maybeSingle();
      if (error) throw error;
      return data as JournalUserFeedback | null;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useSubmitFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { target_type: string; target_id: string; feedback: "confirm" | "correct" | "dismiss"; note?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("journal_user_feedback")
        .upsert({
          user_id: user.id,
          target_type: params.target_type,
          target_id: params.target_id,
          feedback: params.feedback,
          note: params.note || null,
        }, { onConflict: "user_id,target_type,target_id,feedback" });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["journal-feedback", vars.target_type, vars.target_id] });
    },
  });
}
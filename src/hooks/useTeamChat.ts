import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type TeamChatRole = "user" | "admin" | "ai" | "system";
export type TeamChatStatus = "open" | "assigned" | "waiting" | "resolved" | "closed";
export type TeamChatPriority = "low" | "normal" | "high" | "urgent";

export interface TeamChatThread {
  id: string;
  user_id: string;
  subject: string;
  status: TeamChatStatus;
  priority: TeamChatPriority;
  ai_enabled: boolean;
  assigned_admin_id: string | null;
  last_message_at: string;
  last_message_preview: string | null;
  unread_for_user: number;
  unread_for_admin: number;
  created_at: string;
  updated_at: string;
}

export interface TeamChatMessage {
  id: string;
  thread_id: string;
  sender_id: string | null;
  sender_role: TeamChatRole;
  content: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminTeamChatThread extends TeamChatThread {
  display_name?: string | null;
  email?: string | null;
  message_count?: number;
}

export const TEAM_CHAT_AI_PREF_KEY = "satyug-team-chat-ai-enabled";

export function getTeamChatAiPreference(): boolean {
  try {
    const raw = localStorage.getItem(TEAM_CHAT_AI_PREF_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setTeamChatAiPreference(enabled: boolean) {
  try {
    localStorage.setItem(TEAM_CHAT_AI_PREF_KEY, String(enabled));
  } catch {
    /* ignore */
  }
}

async function callTeamChat<T>(payload: Record<string, unknown>): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/team-chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify(payload),
  });

  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(json?.error || `AI request failed (${resp.status})`);
  }
  return json as T;
}

// ── My conversations ─────────────────────────────────────────

export function useMyTeamThreads() {
  return useQuery({
    queryKey: ["team-chat-my-threads"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [] as TeamChatThread[];

      const { data, error } = await supabase
        .from("team_chat_threads")
        .select("*")
        .eq("user_id", user.id)
        .order("last_message_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as TeamChatThread[];
    },
  });
}

export function useTeamChatMessages(threadId: string | null) {
  return useQuery({
    queryKey: ["team-chat-messages", threadId],
    enabled: !!threadId,
    queryFn: async () => {
      if (!threadId) return [] as TeamChatMessage[];
      const { data, error } = await supabase
        .from("team_chat_messages")
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as TeamChatMessage[];
    },
  });
}

export function useTeamChatUnread() {
  return useQuery({
    queryKey: ["team-chat-unread"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;
      const { data, error } = await supabase
        .from("team_chat_threads")
        .select("unread_for_user")
        .eq("user_id", user.id)
        .gt("unread_for_user", 0);
      if (error) return 0;
      return (data ?? []).reduce((sum, row: { unread_for_user: number | null }) => sum + (row.unread_for_user || 0), 0);
    },
    refetchInterval: 45000,
  });
}

export function useCreateTeamThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ subject, content }: { subject: string; content: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: thread, error } = await supabase
        .from("team_chat_threads")
        .insert({
          user_id: user.id,
          subject: subject.trim().slice(0, 140) || "New conversation",
          ai_enabled: getTeamChatAiPreference(),
        })
        .select()
        .single();
      if (error) throw error;

      if (content.trim()) {
        const { error: msgError } = await supabase.from("team_chat_messages").insert({
          thread_id: (thread as TeamChatThread).id,
          sender_id: user.id,
          sender_role: "user",
          content: content.trim().slice(0, 2000),
        });
        if (msgError) throw msgError;
      }

      return thread as TeamChatThread;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
    },
  });
}

export function useSendTeamMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      threadId,
      content,
      role = "user",
    }: {
      threadId: string;
      content: string;
      role?: "user" | "admin";
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: message, error } = await supabase
        .from("team_chat_messages")
        .insert({
          thread_id: threadId,
          sender_id: user.id,
          sender_role: role,
          content: content.trim().slice(0, 2000),
        })
        .select()
        .single();
      if (error) throw error;

      return message as TeamChatMessage;
    },
    onSuccess: (_message, variables) => {
      qc.invalidateQueries({ queryKey: ["team-chat-messages", variables.threadId] });
      qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-unread"] });
    },
  });
}

export function useAskAiReply() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (threadId: string) => {
      const result = await callTeamChat<{ message?: TeamChatMessage; skipped?: string }>({
        action: "reply",
        threadId,
      });
      return result;
    },
    onSuccess: (_result, threadId) => {
      qc.invalidateQueries({ queryKey: ["team-chat-messages", threadId] });
      qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
    },
  });
}

export function useUpdateTeamThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      threadId,
      patch,
    }: {
      threadId: string;
      patch: Partial<Pick<TeamChatThread, "subject" | "status" | "priority" | "ai_enabled" | "assigned_admin_id">>;
    }) => {
      const { data, error } = await supabase
        .from("team_chat_threads")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", threadId)
        .select()
        .single();
      if (error) throw error;
      return data as TeamChatThread;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-unread"] });
    },
  });
}

export function useMarkTeamChatRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (threadId: string) => {
      const { error } = await supabase.rpc("team_chat_mark_read", { p_thread_id: threadId });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-threads"] });
      qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
      qc.invalidateQueries({ queryKey: ["team-chat-admin-unread"] });
    },
  });
}

/**
 * Subscribes to live messages for one thread (or every thread when the id is
 * omitted) and refreshes the relevant queries when something changes.
 */
export function useTeamChatLive(threadId: string | null, scope: "user" | "admin" = "user") {
  const qc = useQueryClient();

  useEffect(() => {
    const suffix = threadId ? `:${threadId}` : ":all";
    const channel = supabase
      .channel(`team-chat-live-${scope}${suffix}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "team_chat_messages",
          ...(threadId ? { filter: `thread_id=eq.${threadId}` } : {}),
        },
        () => {
          if (threadId) qc.invalidateQueries({ queryKey: ["team-chat-messages", threadId] });
          qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
          qc.invalidateQueries({ queryKey: ["team-chat-admin-threads"] });
          qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
          qc.invalidateQueries({ queryKey: ["team-chat-admin-unread"] });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "team_chat_threads" },
        () => {
          qc.invalidateQueries({ queryKey: ["team-chat-my-threads"] });
          qc.invalidateQueries({ queryKey: ["team-chat-admin-threads"] });
          qc.invalidateQueries({ queryKey: ["team-chat-unread"] });
          qc.invalidateQueries({ queryKey: ["team-chat-admin-unread"] });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, scope, qc]);
}

// ── Admin inbox ──────────────────────────────────────────────

export function useAdminTeamThreads(status: TeamChatStatus | "all" = "all") {
  return useQuery({
    queryKey: ["team-chat-admin-threads", status],
    queryFn: async () => {
      let query = supabase
        .from("team_chat_threads")
        .select("*")
        .order("last_message_at", { ascending: false })
        .limit(200);

      if (status !== "all") query = query.eq("status", status);

      const { data: threads, error } = await query;
      if (error) throw error;

      const rows = (threads ?? []) as TeamChatThread[];
      const userIds = [...new Set(rows.map((t) => t.user_id))];

      const { data: profiles } = userIds.length
        ? await supabase.from("profiles").select("user_id, display_name").in("user_id", userIds)
        : { data: [] as { user_id: string; display_name: string | null }[] };

      const profileMap = new Map(
        (profiles ?? []).map((p: { user_id: string; display_name: string | null }) => [p.user_id, p.display_name]),
      );

      return rows.map((thread) => ({
        ...thread,
        display_name: profileMap.get(thread.user_id) ?? null,
      })) as AdminTeamChatThread[];
    },
  });
}

export function useAdminTeamUnread() {
  return useQuery({
    queryKey: ["team-chat-admin-unread"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("team_chat_threads")
        .select("unread_for_admin")
        .gt("unread_for_admin", 0);
      if (error) return 0;
      return (data ?? []).reduce((sum, row: { unread_for_admin: number | null }) => sum + (row.unread_for_admin || 0), 0);
    },
    refetchInterval: 45000,
  });
}

export function useTeamChatAiAssist() {
  return useMutation({
    mutationFn: async ({ threadId, mode }: { threadId: string; mode: "assist" | "summary" }) => {
      return callTeamChat<{ suggestion?: string; summary?: string }>({
        action: mode,
        threadId,
      });
    },
  });
}

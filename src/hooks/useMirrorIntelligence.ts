import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAnalyticsData } from "@/hooks/useAnalyticsData";
import { buildMirror, type MirrorModel } from "@/lib/mirror";
import {
  loadConfirmations,
  saveConfirmation,
  type ConfirmationStatus,
  type InsightConfirmation,
} from "@/lib/mirror/confirmations";

async function currentUserId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * The single hook the Mirror UI reads. It combines the existing analytics
 * queries with V-Level history and the reader's own confirmations, then folds
 * everything into one deterministic model.
 */
export function useMirrorIntelligence() {
  const data = useAnalyticsData();

  const { data: userId } = useQuery({
    queryKey: ["mirror-user-id"],
    staleTime: 10 * 60 * 1000,
    queryFn: currentUserId,
  });

  const { data: vLevelHistory } = useQuery({
    queryKey: ["mirror-vlevel-history", userId],
    enabled: Boolean(userId),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      if (!userId) return [];
      const { data: rows, error } = await (supabase as any)
        .from("v_level_history")
        .select("value,band,created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(180);
      if (error) {
        console.warn("[mirror] v_level_history query failed:", error.message);
        return [];
      }
      return (rows || []) as Array<{ value: number; band: number; created_at?: string }>;
    },
  });

  const confirmationsQuery = useQuery({
    queryKey: ["mirror-confirmations", userId],
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
    queryFn: async () => (userId ? loadConfirmations(userId) : {}),
  });

  const queryClient = useQueryClient();

  const confirmMutation = useMutation({
    mutationFn: async (args: { insightId: string; status: ConfirmationStatus; note?: string }) => {
      const uid = userId ?? (await currentUserId()) ?? "";
      return saveConfirmation(uid, args.insightId, args.status, args.note);
    },
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: ["mirror-confirmations", userId] });
      const previous = queryClient.getQueryData<Record<string, InsightConfirmation>>([
        "mirror-confirmations",
        userId,
      ]);
      if (previous) {
        queryClient.setQueryData(["mirror-confirmations", userId], {
          ...previous,
          [args.insightId]: {
            insightId: args.insightId,
            status: args.status,
            note: args.note ?? null,
            at: new Date().toISOString(),
          },
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(["mirror-confirmations", userId], ctx.previous);
      }
    },
  });

  const model: MirrorModel | null = useMemo(() => {
    if (data.isLoading) return null;
    return buildMirror({
      profile: data.profile,
      plan: data.plan,
      sessions: data.sessions,
      journals: data.journals,
      tasks: data.tasks,
      obsTask: data.obsTask,
      reflections: data.reflections,
      loops: data.loops,
      samskaras: data.samskaras,
      psycheData: data.psycheData,
      regressions: data.regressions,
      loopSeverity: (data.engine as any)?.data?.loopSeverity ?? null,
      vLevelHistory: vLevelHistory || [],
    });
  }, [
    data.isLoading,
    data.profile,
    data.plan,
    data.sessions,
    data.journals,
    data.tasks,
    data.obsTask,
    data.reflections,
    data.loops,
    data.samskaras,
    data.psycheData,
    data.regressions,
    data.engine,
    vLevelHistory,
  ]);

  return {
    data,
    model,
    userId: userId ?? null,
    confirmations: confirmationsQuery.data ?? {},
    setConfirmation: (insightId: string, status: ConfirmationStatus, note?: string) =>
      confirmMutation.mutate({ insightId, status, note }),
  };
}

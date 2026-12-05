// ============================================================
// LIFE V1 — React hooks over the LIFE service layer.
// All data is persistent Supabase state; no local-only demo data.
// ============================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  analyzeEntry,
  type LifeAnalyzeResponse,
} from "@/lib/life/analysisService";
import { captureEntry, getConsent, listEntries, updateConsent, clearDraft, loadDraft, saveDraft, type CaptureInput, type LifeEntryRow } from "@/lib/life/captureService";
import { deleteDiscovery, listDiscoveries, reviewDiscovery, type LifeDiscoveryRow } from "@/lib/life/discoveryService";
import { listEdges, listNodes, type LifeGraphEdgeRow, type LifeGraphNodeRow } from "@/lib/life/graphService";
import { getOverview, type LifeOverview } from "@/lib/life/intelligenceService";
import type { LifeCaptureKind } from "@/lib/life/types";

export const lifeKeys = {
  entries: ["life", "entries"] as const,
  discoveries: (status: string) => ["life", "discoveries", status] as const,
  graphNodes: ["life", "graph", "nodes"] as const,
  graphEdges: ["life", "graph", "edges"] as const,
  overview: ["life", "overview"] as const,
  consent: ["life", "consent"] as const,
  draft: ["life", "draft"] as const,
};

export function useLifeEntries(limit = 60, kind?: LifeCaptureKind) {
  return useQuery<LifeEntryRow[]>({
    queryKey: [...lifeKeys.entries, limit, kind ?? "all"],
    queryFn: () => listEntries(limit, kind),
    staleTime: 30_000,
  });
}

export function useLifeOverview() {
  return useQuery<LifeOverview>({
    queryKey: lifeKeys.overview,
    queryFn: getOverview,
    staleTime: 30_000,
  });
}

export function useLifeDiscoveries(status: "active" | "confirmed" | "dismissed" | "all" = "active") {
  return useQuery<LifeDiscoveryRow[]>({
    queryKey: lifeKeys.discoveries(status),
    queryFn: () => listDiscoveries(status),
    staleTime: 30_000,
  });
}

export function useLifeGraphNodes() {
  return useQuery<LifeGraphNodeRow[]>({
    queryKey: lifeKeys.graphNodes,
    queryFn: () => listNodes(160),
    staleTime: 30_000,
  });
}

export function useLifeGraphEdges() {
  return useQuery<LifeGraphEdgeRow[]>({
    queryKey: lifeKeys.graphEdges,
    queryFn: () => listEdges(),
    staleTime: 30_000,
  });
}

export function useLifeConsent() {
  return useQuery({
    queryKey: lifeKeys.consent,
    queryFn: getConsent,
    staleTime: 5 * 60_000,
  });
}

export function useUpdateLifeConsent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateConsent,
    onSuccess: () => qc.invalidateQueries({ queryKey: lifeKeys.consent }),
  });
}

export function useLifeDraft() {
  return useQuery<{ content: string; kind: LifeCaptureKind } | null>({
    queryKey: lifeKeys.draft,
    queryFn: loadDraft,
    staleTime: 10_000,
  });
}

export function useSaveLifeDraft() {
  return useMutation({
    mutationFn: ({ content, kind }: { content: string; kind: LifeCaptureKind }) => saveDraft(content, kind),
  });
}

export function useClearLifeDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clearDraft,
    onSuccess: () => qc.invalidateQueries({ queryKey: lifeKeys.draft }),
  });
}

/** Save a capture and immediately run the LIFE intelligence pipeline. */
export function useLifeCapture() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CaptureInput) => {
      const entry = await captureEntry(input);
      try {
        const analysis: LifeAnalyzeResponse = await analyzeEntry(entry.id);
        return { entry, analysis, degraded: analysis.degraded, failed: false, crisis: false };
      } catch (error) {
        // The entry is durable even if the AI pass fails; the UI retries.
        const message = (error as Error)?.message ?? "";
        const crisis = /crisis|crisis_support/i.test(message);
        return { entry, analysis: null, degraded: false, failed: !crisis, crisis };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["life"] });
      qc.invalidateQueries({ queryKey: ["journal"] });
    },
  });
}

export function useLifeAnalyzeEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: analyzeEntry,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["life"] });
      qc.invalidateQueries({ queryKey: ["journal"] });
    },
  });
}

export function useReviewDiscovery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, context }: { id: string; action: "confirm" | "not_quite" | "dismiss"; context?: string }) =>
      reviewDiscovery(id, action, context),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["life", "discoveries"] }),
  });
}

export function useDeleteDiscovery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteDiscovery,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["life", "discoveries"] }),
  });
}
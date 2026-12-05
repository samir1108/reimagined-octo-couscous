// ============================================================
// LifeIntelligenceService — longitudinal intelligence over the
// user's own data. Reuses the existing journal infrastructure
// (entries, themes, insights, emotional signals, thoughts) and
// LIFE's own discoveries/graph. Nothing here fabricates data:
// when there is insufficient evidence, it returns empty results
// rather than inventing a pattern.
// ============================================================

import { supabase } from "@/lib/supabase";
import type { LifeEntryRow } from "./captureService";
import type { LifeDiscoveryRow } from "./discoveryService";
import type { LifeGraphNodeRow } from "./graphService";

export interface LifeOverview {
  entryCount: number;
  discoveryCount: number;
  confirmedCount: number;
  nodeCount: number;
  lastCapturedAt: string | null;
  dominantKinds: { kind: string; count: number }[];
  captureByDay: { date: string; count: number }[];
}

/** A small, honest overview. Always computed from real rows. */
export async function getOverview(): Promise<LifeOverview> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return { entryCount: 0, discoveryCount: 0, confirmedCount: 0, nodeCount: 0, lastCapturedAt: null, dominantKinds: [], captureByDay: [] };
  }
  const userId = userData.user.id;

  const [entries, discoveries, nodes] = await Promise.all([
    supabase
      .from("journal_entries")
      .select("id, created_at, entry_kind")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(300),
    supabase
      .from("life_discoveries")
      .select("id, status")
      .eq("user_id", userId),
    supabase
      .from("life_graph_nodes")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
  ]);

  const entryRows = (entries.data ?? []) as { id: string; created_at: string; entry_kind: string }[];
  const discoveryRows = (discoveries.data ?? []) as { id: string; status: string }[];

  const kindCounts = new Map<string, number>();
  for (const row of entryRows) kindCounts.set(row.entry_kind, (kindCounts.get(row.entry_kind) ?? 0) + 1);

  const dayCounts = new Map<string, number>();
  for (const row of entryRows) {
    const day = row.created_at.slice(0, 10);
    dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
  }

  return {
    entryCount: entryRows.length,
    discoveryCount: discoveryRows.filter((d) => d.status !== "dismissed").length,
    confirmedCount: discoveryRows.filter((d) => d.status === "confirmed").length,
    nodeCount: nodes.count ?? 0,
    lastCapturedAt: entryRows[0]?.created_at ?? null,
    dominantKinds: [...kindCounts.entries()]
      .map(([kind, count]) => ({ kind, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4),
    captureByDay: [...dayCounts.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30),
  };
}

/** Entries not yet understood — surfaced as "unexplored". */
export function unexploredEntries(entries: LifeEntryRow[]): LifeEntryRow[] {
  return entries.filter((entry) => entry.analysis_status !== "complete").slice(0, 6);
}

/** Exploration candidates derived from real discoveries. */
export function sessionCandidates(
  discoveries: LifeDiscoveryRow[],
): { discovery: LifeDiscoveryRow; analyst: LifeDiscoveryRow["analyst"] }[] {
  return discoveries
    .filter((d) => d.status === "active" && d.user_state !== "dismissed")
    .slice(0, 4)
    .map((discovery) => ({ discovery, analyst: discovery.analyst }));
}

/** Graph summary for the Life Map. */
export function graphSummary(nodes: LifeGraphNodeRow[]): { type: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const node of nodes) counts.set(node.node_type, (counts.get(node.node_type) ?? 0) + 1);
  return [...counts.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
}
// ============================================================
// LifeGraphService — the persistent LIFE knowledge graph.
// Nodes and edges are stored in Supabase (life_graph_nodes /
// life_graph_edges) with provenance + confidence + user_state so
// AI-generated relationships are never presented as fact.
// ============================================================

import { supabase } from "@/lib/supabase";
import { normalizeLabel, type LifeNodeType, type LifeRelationKind } from "./types";

export interface LifeGraphNodeRow {
  id: string;
  node_type: LifeNodeType;
  label: string;
  normalized_label: string;
  summary: string | null;
  entry_id: string | null;
  confidence: number;
  mention_count: number;
  first_seen_at: string;
  last_seen_at: string;
}

export interface LifeGraphEdgeRow {
  id: string;
  from_node: string;
  to_node: string;
  relation: string;
  relation_kind: LifeRelationKind;
  entry_id: string | null;
  explanation: string | null;
  confidence: number;
  provenance: string;
  user_state: string;
}

export async function listNodes(limit = 120): Promise<LifeGraphNodeRow[]> {
  const { data, error } = await supabase
    .from("life_graph_nodes")
    .select("*")
    .order("mention_count", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as LifeGraphNodeRow[];
}

export async function listEdges(): Promise<LifeGraphEdgeRow[]> {
  const { data, error } = await supabase.from("life_graph_edges").select("*");
  if (error) throw error;
  return (data ?? []) as LifeGraphEdgeRow[];
}

/** Node neighbours — the entry point for "explore connections". */
export async function neighboursOf(nodeId: string): Promise<{ node: LifeGraphNodeRow; edge: LifeGraphEdgeRow }[]> {
  const { data: edges } = await supabase
    .from("life_graph_edges")
    .select("*")
    .or(`from_node.eq.${nodeId},to_node.eq.${nodeId}`);
  if (!edges || edges.length === 0) return [];

  const ids = new Set<string>();
  for (const edge of edges as LifeGraphEdgeRow[]) {
    ids.add(edge.from_node);
    ids.add(edge.to_node);
  }
  const { data: nodes } = await supabase.from("life_graph_nodes").select("*").in("id", [...ids]);
  const byId = new Map((nodes ?? []).map((node: any) => [node.id, node as LifeGraphNodeRow]));

  const out: { node: LifeGraphNodeRow; edge: LifeGraphEdgeRow }[] = [];
  for (const edge of edges as LifeGraphEdgeRow[]) {
    const otherId = edge.from_node === nodeId ? edge.to_node : edge.from_node;
    const node = byId.get(otherId);
    if (node) out.push({ node, edge });
  }
  return out;
}

/** The user can correct or reject an AI-proposed relationship. */
export async function setEdgeState(edgeId: string, state: "confirmed" | "not_quite" | "dismissed"): Promise<void> {
  await supabase.from("life_graph_edges").update({ user_state: state }).eq("id", edgeId);
}

export async function createUserNode(input: {
  nodeType: LifeNodeType;
  label: string;
  summary?: string;
  entryId?: string | null;
}): Promise<LifeGraphNodeRow> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error("Not authenticated");
  const { data, error } = await supabase
    .from("life_graph_nodes")
    .insert({
      user_id: userData.user.id,
      node_type: input.nodeType,
      label: input.label,
      normalized_label: normalizeLabel(input.label),
      summary: input.summary ?? null,
      entry_id: input.entryId ?? null,
      confidence: 1,
      metadata: { created_by: "user" },
    })
    .select()
    .single();
  if (error) throw error;
  return data as LifeGraphNodeRow;
}

export async function deleteNode(nodeId: string): Promise<void> {
  await supabase.from("life_graph_nodes").delete().eq("id", nodeId);
}
// ============================================================
// LifeDiscoveryService — the evolving discovery engine.
// Every discovery is evidence-backed, carries a confidence score,
// and starts as "unreviewed". The user can confirm, say "not
// quite", dismiss, or add context. Nothing is auto-confirmed and
// no diagnosis is ever produced.
// ============================================================

import { supabase } from "@/lib/supabase";
import type { LifeAnalyst } from "./types";

export type LifeDiscoveryStatus = "active" | "confirmed" | "dismissed";
export type LifeDiscoveryUserState = "unreviewed" | "confirmed" | "not_quite" | "dismissed";

export interface LifeDiscoveryRow {
  id: string;
  title: string;
  statement: string;
  explanation: string | null;
  analyst: LifeAnalyst;
  supporting_entry_ids: string[];
  evidence: { entryId: string; excerpt: string }[];
  confidence: number;
  status: LifeDiscoveryStatus;
  user_state: LifeDiscoveryUserState;
  user_context: string | null;
  domain: string | null;
  window_days: number | null;
  created_at: string;
  updated_at: string;
}

export async function listDiscoveries(
  status: LifeDiscoveryStatus | "all" = "active",
): Promise<LifeDiscoveryRow[]> {
  let query = supabase
    .from("life_discoveries")
    .select("*")
    .order("updated_at", { ascending: false });
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as LifeDiscoveryRow[];
}

/** The four validation actions the spec requires. */
export async function reviewDiscovery(
  id: string,
  action: "confirm" | "not_quite" | "dismiss",
  context?: string,
): Promise<void> {
  const patch: Record<string, unknown> =
    action === "confirm"
      ? { status: "confirmed", user_state: "confirmed" }
      : action === "dismiss"
        ? { status: "dismissed", user_state: "dismissed" }
        : { user_state: "not_quite" };
  if (context?.trim()) patch.user_context = context.trim();
  const { error } = await supabase.from("life_discoveries").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteDiscovery(id: string): Promise<void> {
  await supabase.from("life_discoveries").delete().eq("id", id);
}

export async function getDiscovery(id: string): Promise<LifeDiscoveryRow | null> {
  const { data } = await supabase.from("life_discoveries").select("*").eq("id", id).maybeSingle();
  return (data as LifeDiscoveryRow) ?? null;
}
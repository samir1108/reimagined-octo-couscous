import { supabase } from "@/lib/supabase";
import type { WitnessWorldId } from "../types";

export type WitnessEventName =
  | "game_start"
  | "world_enter"
  | "level_start"
  | "level_complete"
  | "level_abandon"
  | "level_retry"
  | "hint_used"
  | "level_replay"
  | "difficulty_change"
  | "reflection_complete";

export interface WitnessEvent {
  name: WitnessEventName;
  levelId?: string;
  worldId?: WitnessWorldId;
  payload?: Record<string, unknown>;
  at: number;
}

const QUEUE_KEY = "conscious-witness-events-v1";
const MAX_QUEUE = 200;

export function createEvent(
  name: WitnessEventName,
  extra: { levelId?: string; worldId?: WitnessWorldId; payload?: Record<string, unknown>; at?: number } = {},
): WitnessEvent {
  return {
    name,
    levelId: extra.levelId,
    worldId: extra.worldId,
    payload: extra.payload,
    at: extra.at ?? Date.now(),
  };
}

export function readQueue(): WitnessEvent[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WitnessEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function queueEvent(event: WitnessEvent): WitnessEvent[] {
  const next = [...readQueue(), event].slice(-MAX_QUEUE);
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
    } catch {
      /* storage optional */
    }
  }
  return next;
}

export async function flushEvents(userId: string): Promise<number> {
  const pending = readQueue();
  if (pending.length === 0) return 0;

  const rows = pending.map((e) => ({
    user_id: userId,
    event: e.name,
    level_id: e.levelId ?? null,
    world_id: e.worldId ?? null,
    payload: e.payload ?? {},
  }));

  const { error } = await supabase.from("game_witness_events").insert(rows);
  if (error) return 0;

  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(QUEUE_KEY, "[]");
    } catch {
      /* storage optional */
    }
  }
  return rows.length;
}

export function emitEvent(userId: string | null | undefined, event: WitnessEvent): void {
  queueEvent(event);
  if (userId) void flushEvents(userId);
}

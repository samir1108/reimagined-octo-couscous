import { supabase } from "@/lib/supabase";
import type { WitnessLevelProgress, WitnessProgress } from "../types";
import { emptyProgress, loadProgress, mergeProgress, saveProgress } from "./store";

interface ProgressRow {
  level_id: string;
  completed: boolean;
  best_accuracy: number;
  best_score: number;
  attempts: number;
  stars: number;
  last_played_at: string | null;
}

export async function pullProgress(userId: string): Promise<WitnessProgress> {
  const { data, error } = await supabase
    .from("game_witness_progress")
    .select("level_id, completed, best_accuracy, best_score, attempts, stars, last_played_at")
    .eq("user_id", userId);

  if (error || !Array.isArray(data)) return emptyProgress();

  const levels: Record<string, WitnessLevelProgress> = {};
  for (const row of data as ProgressRow[]) {
    levels[row.level_id] = {
      levelId: row.level_id,
      completed: !!row.completed,
      bestAccuracy: Number(row.best_accuracy) || 0,
      bestScore: Number(row.best_score) || 0,
      attempts: Number(row.attempts) || 0,
      stars: (Math.min(3, Math.max(0, Number(row.stars) || 0)) as 0 | 1 | 2 | 3),
      lastPlayedAt: row.last_played_at ? new Date(row.last_played_at).getTime() : null,
    };
  }

  return { ...emptyProgress(), levels };
}

export async function pushProgress(userId: string, progress: WitnessProgress): Promise<void> {
  const rows = Object.values(progress.levels)
    .filter((l) => l.lastPlayedAt !== null)
    .map((l) => ({
      user_id: userId,
      level_id: l.levelId,
      completed: l.completed,
      best_accuracy: l.bestAccuracy,
      best_score: l.bestScore,
      attempts: l.attempts,
      stars: l.stars,
      last_played_at: l.lastPlayedAt ? new Date(l.lastPlayedAt).toISOString() : null,
      updated_at: new Date().toISOString(),
    }));

  if (rows.length === 0) return;

  await supabase
    .from("game_witness_progress")
    .upsert(rows, { onConflict: "user_id,level_id" });
}

export async function syncProgress(userId: string): Promise<WitnessProgress> {
  const local = loadProgress();
  const remote = await pullProgress(userId);
  const merged = mergeProgress(local, remote);
  saveProgress(merged);
  await pushProgress(userId, merged);
  return merged;
}

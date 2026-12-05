// ============================================================
// LifeAnalysisService — runs the LIFE intelligence pipeline.
// One orchestration call to the existing specialized-practices
// edge function (action: "life-analyze"). No mock intelligence.
// ============================================================

import { supabase } from "@/lib/supabase";
import type { LifeAnalysisResult, LifeAnalyst } from "./types";

export interface LifeAnalyzeResponse {
  analysisId: string;
  cached: boolean;
  degraded: boolean;
  life: true;
  result?: LifeAnalysisResult;
}

export async function analyzeEntry(entryId: string): Promise<LifeAnalyzeResponse> {
  const { data, error } = await supabase.functions.invoke("specialized-practices", {
    body: { action: "life-analyze", entryId },
  });
  if (error) throw error;
  const payload = data as LifeAnalyzeResponse & { error?: string };
  if (payload?.error) throw new Error(payload.error);
  return payload;
}

/**
 * Deterministic, non-AI surface reading of an entry so the UI never has to
 * pretend an absent backend produced analysis. Used only as an honest
 * fallback when the pipeline has not run (or consent is off).
 */
export function localSurfaceReading(entry: { id: string; title: string | null; content: string }) {
  const blocks = entry.content
    .split(/\n\s*\n|\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .slice(0, 8);
  return {
    segments: blocks.map((block, i) => ({
      title: block.split(/\s+/).slice(0, 8).join(" ").slice(0, 64) || `Part ${i + 1}`,
      excerpt: block.slice(0, 220),
      confidence: 0.3,
    })),
    analystVersions: [] as LifeAnalyst[],
  };
}
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MirrorBand, MirrorHistoryEntry } from '@/lib/mirrors/adaptiveEngine';
import {
  loadMirrorHistory,
  mirrorReadingsTable,
  type MirrorReadingWrite,
} from '@/lib/mirrors/mirrorBridge';

/**
 * The user's mirror history, shaped for the adaptive engine.
 *
 * This is the read side of the depth loop. planMirror() uses it to decide
 * which tier to ask at, which dimensions are already covered, and whether a
 * repeated mirror has earned an escalation.
 */
export function useMirrorHistory() {
  return useQuery({
    queryKey: ['mirror-history'],
    queryFn: () => loadMirrorHistory(),
    staleTime: 60_000,
  });
}

export type { MirrorReadingWrite };

/**
 * Persist a completed mirror reading.
 *
 * Upserts on (user_id, mirror_number) so re-taking a mirror deepens the same
 * row rather than accumulating duplicates — the adaptive engine reads history
 * as one entry per checkpoint.
 */
export function useWriteMirrorReading() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: MirrorReadingWrite) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await mirrorReadingsTable().upsert(
        {
          user_id: user.id,
          mirror_number: input.mirrorNumber,
          mirror_slug: input.slug,
          title: input.title,
          module: input.module,
          score: Math.max(0, Math.min(100, Math.round(input.score))),
          confidence: input.confidence,
          band: input.band,
          sub_scores: input.subScores,
          tags: input.tags,
          tier: input.tier,
          pruned_count: input.prunedCount,
          evidence: input.evidence,
          reading_note: input.readingNote,
          day_zero: input.dayZero,
          source: input.source,
        },
        { onConflict: 'user_id,mirror_number' },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mirror-history'] });
      qc.invalidateQueries({ queryKey: ['mirror-readings'] });
      qc.invalidateQueries({ queryKey: ['pre-journey'] });
      qc.invalidateQueries({ queryKey: ['consciousness-engine'] });
      qc.invalidateQueries({ queryKey: ['mirror-calibration'] });
    },
  });
}

export type { MirrorHistoryEntry, MirrorBand };

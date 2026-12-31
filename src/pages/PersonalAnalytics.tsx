import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuthReady } from "@/hooks/useAuthReady";
import { loadUserMatrix } from "@/lib/user/userMatrix";
import { unifiedStateFromMatrix } from "@/lib/intelligence/unifiedState";
import { loadOutcomes } from "@/lib/intelligence/outcomeStore";
import type { OutcomeRecord } from "@/lib/intelligence/outcomeLedger";
import {
  buildAnalyticsLayers,
  type AnalyticsLayer,
} from "@/lib/analytics/personalAnalytics";
import { buildPracticeAtlas, type PracticeAtlas } from "@/lib/governance/practiceAtlas";

export default function PersonalAnalytics() {
  const { user, isReady } = useAuthReady();
  const navigate = useNavigate();
  const [layers, setLayers] = useState<AnalyticsLayer[] | null>(null);
  const [atlas, setAtlas] = useState<PracticeAtlas | null>(null);

  useEffect(() => {
    if (!isReady) return;
    let mounted = true;
    (async () => {
      const matrix = await loadUserMatrix(supabase, user?.id ?? null);
      const state = unifiedStateFromMatrix(matrix);
      const outcomes: OutcomeRecord[] = user?.id
        ? await loadOutcomes(supabase, user.id, 90).catch(() => [])
        : [];
      if (!mounted) return;
      setLayers(buildAnalyticsLayers({ matrix, state, outcomes }));
      setAtlas(buildPracticeAtlas(outcomes));
    })();
    return () => {
      mounted = false;
    };
  }, [isReady, user?.id]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            10 personal layers, plus your own practice atlas — what actually worked for you.
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="rounded-full border border-border/60 px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          Back
        </button>
      </div>

      {!layers ? (
        <div className="mt-10 text-sm text-muted-foreground">Reading your analytics…</div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {layers.map((layer) => (
              <div key={layer.id} className="rounded-xl border border-border/60 bg-background/40 p-4">
                <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {layer.label}
                </div>
                <div className="mt-1 text-sm text-foreground">{layer.headline}</div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <h2 className="text-sm font-medium text-foreground">Practice atlas — what worked for you</h2>
            {!atlas || atlas.rows.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No outcome records yet. Complete a few sittings and rate "did this help?".
              </p>
            ) : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4">Practice</th>
                      <th className="py-2 pr-4">Sessions</th>
                      <th className="py-2 pr-4">Helped</th>
                      <th className="py-2 pr-4">Score</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {atlas.rows.map((row) => (
                      <tr key={row.practiceId} className="border-t border-border/40">
                        <td className="py-2 pr-4 text-foreground">{row.practiceId}</td>
                        <td className="py-2 pr-4">{row.sessions}</td>
                        <td className="py-2 pr-4">
                          {row.helpedRate === null ? "—" : `${Math.round(row.helpedRate * 100)}%`}
                        </td>
                        <td className="py-2 pr-4">{row.avgScore}</td>
                        <td className="py-2">{row.status.replace("_", " ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuthReady } from "@/hooks/useAuthReady";
import { loadUserMatrix } from "@/lib/user/userMatrix";
import { unifiedStateFromMatrix } from "@/lib/intelligence/unifiedState";
import {
  HUMAN_MIRROR_STAGES,
  buildHumanMirrorView,
  type HumanMirrorStageId,
  type HumanMirrorView,
} from "@/lib/human/humanMirrorView";
import { MIRROR_TAXONOMY_NOTE } from "@/data/human/mirrorDefinitions";

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/40 p-4">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-foreground">{value}</div>
      {hint ? <div className="mt-1 text-xs text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

export default function HumanMirror() {
  const { user, isReady } = useAuthReady();
  const navigate = useNavigate();
  const [view, setView] = useState<HumanMirrorView | null>(null);
  const [stage, setStage] = useState<HumanMirrorStageId>("discover");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isReady) return;
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const matrix = await loadUserMatrix(supabase, user?.id ?? null);
        if (!mounted) return;
        const state = unifiedStateFromMatrix(matrix);
        setView(buildHumanMirrorView({ matrix, state }));
      } catch {
        /* neutral matrix is handled by loadUserMatrix */
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isReady, user?.id]);

  const current = useMemo(
    () => HUMAN_MIRROR_STAGES.find((s) => s.id === stage) ?? HUMAN_MIRROR_STAGES[0],
    [stage],
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">The Human Mirror</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything you are. Everything you experience. Everything you are becoming.
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="rounded-full border border-border/60 px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          Back
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {HUMAN_MIRROR_STAGES.map((s) => (
          <button
            key={s.id}
            onClick={() => setStage(s.id)}
            className={
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
              (stage === s.id
                ? "border-primary/60 bg-primary/10 text-foreground"
                : "border-border/50 text-muted-foreground hover:text-foreground")
            }
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs italic text-muted-foreground">{current.tagline}</p>

      {loading || !view ? (
        <div className="mt-10 text-sm text-muted-foreground">Reading your mirror…</div>
      ) : (
        <div className="mt-6 space-y-6">
          {stage === "discover" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="V-Level" value={view.discover.vLevel ?? "—"} hint="vertical development" />
              <Stat label="H-Level" value={view.discover.hLevel ?? "—"} hint="horizontal breadth" />
              <Stat label="Dimensions measured" value={view.discover.dimensionCount} hint={`of 100`} />
              <Stat label="Master dimensions" value={view.discover.masterCount} />
              <Stat label="Dominant path" value={view.discover.dominantPath ?? "—"} />
              <Stat label="Active practices" value={view.discover.practiceCount} />
            </div>
          )}

          {stage === "observe" && (
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-foreground">Today's 3 mirrors</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {view.observe.dailyMirrors.map((m) => (
                  <div key={m.id} className="rounded-xl border border-border/60 bg-background/40 p-4">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">{m.group}</div>
                    <div className="mt-1 font-medium">{m.label}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{m.what}</div>
                  </div>
                ))}
              </div>
              {view.observe.topMirrors.length > 0 && (
                <div>
                  <h2 className="text-sm font-medium text-foreground">Priority mirrors</h2>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                    {view.observe.topMirrors.map((m) => (
                      <li key={m.id}>
                        <span className="text-foreground">{m.id}</span> — {m.reasons.join(", ")}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                118 mirrors on demand · {MIRROR_TAXONOMY_NOTE}
              </p>
            </div>
          )}

          {stage === "decode" && (
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-foreground">Active loops</h2>
              {view.decode.loops.length === 0 ? (
                <p className="text-sm text-muted-foreground">No active loops recorded yet.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {view.decode.loops.map((loop) => (
                    <li key={loop} className="rounded-full border border-border/60 px-3 py-1 text-xs">
                      {loop}
                    </li>
                  ))}
                </ul>
              )}
              <h2 className="text-sm font-medium text-foreground">Weakest dimensions</h2>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {view.decode.weakest.map((d) => (
                  <li key={d.key}>
                    {d.label ?? d.key}: {d.level ?? "—"} (confidence {(d.confidence * 100).toFixed(0)}%)
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">Life stress: {Math.round(view.decode.lifeStress * 100)}%</p>
            </div>
          )}

          {stage === "understand" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Witness stability" value={Math.round(view.understand.witness.stability * 100) + "%"} />
                <Stat label="Witness depth" value={Math.round(view.understand.witness.depth * 100) + "%"} />
                <Stat label="Witness gap" value={Math.round(view.understand.witness.gap * 100) + "%"} />
                <Stat label="Witness band" value={view.understand.witnessBand} />
              </div>
              <h2 className="text-sm font-medium text-foreground">Life domains</h2>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {view.understand.lifeDomains.map((d) => (
                  <li key={d.id} className={d.stressed ? "text-amber-300" : ""}>
                    {d.label}: {d.score}/10 {d.stressed ? "(stressed)" : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stage === "transform" && (
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-foreground">Practices</h2>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {view.transform.practices.length === 0 ? (
                  <li>No practice levels yet — start with a sitting.</li>
                ) : (
                  view.transform.practices.map((p) => (
                    <li key={p.id}>
                      {p.label}: level {p.level}
                    </li>
                  ))
                )}
              </ul>
              {view.transform.due.length > 0 && (
                <p className="text-xs text-amber-300">Due for review: {view.transform.due.join(", ")}</p>
              )}
            </div>
          )}

          {stage === "integrate" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Dimensions measured" value={`${view.integrate.measuredDims}/${view.integrate.totalDims}`} />
              <Stat label="Sessions logged" value={view.integrate.outcomes.total} />
              <Stat label="Helped" value={view.integrate.outcomes.helped} />
              <Stat label="H-Level" value={view.integrate.outcomes.hLevel ?? "—"} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

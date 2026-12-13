import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loadGenerativeSession, startGenerativeSession } from "@/lib/session-shell/api";
import { SessionShellProvider } from "@/lib/session-shell/SessionShellContext";
import { GuidedFlowShell } from "@/components/session-shell/GuidedFlowShell";
import { PreflightCard } from "@/components/session-shell/PreflightCard";
import { applyPreflightRepair, preflightSessionPlan, type PreflightRepair } from "@/lib/session-shell/preflight";
import HomeOrb from "@/components/orb/HomeOrb";
import { Button } from "@/design-system";
import { toast } from "sonner";
import type { SessionPlan } from "@/lib/session-shell/types";

export default function GenerativeSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<SessionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [repairing, setRepairing] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    setError(null);
    setPlan(null);
    (async () => {
      try {
        const res = await loadGenerativeSession(sessionId);
        if (cancelled) return;
        if (!res) setError("This sitting could not be found.");
        else setPlan(res.plan);
      } catch {
        if (!cancelled) setError("This sitting could not be loaded.");
      }
    })();
    return () => { cancelled = true; };
  }, [sessionId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // Validate before the sitting can be held. A failing plan is shown, not
  // silently swapped for a different practice.
  const preflight = useMemo(
    () =>
      preflightSessionPlan(plan, {
        mode: plan?._meta?.mode,
        budgetSeconds: plan?._meta?.budgetSeconds,
      }),
    [plan],
  );

  const handleRepair = useCallback(
    async (repair: PreflightRepair) => {
      if (!plan) return;
      setRepairing(true);
      try {
        const shaped = applyPreflightRepair(plan, repair.id, {
          mode: plan._meta?.mode,
          budgetSeconds: plan._meta?.budgetSeconds,
        });
        const budgetSeconds = plan._meta?.budgetSeconds ?? preflight.totalSeconds;
        const { sessionId: nextId } = await startGenerativeSession({
          intent: shaped.plan.intent,
          mode: shaped.mode,
          budgetSeconds,
          timeBudgetMin: Math.max(1, Math.round(budgetSeconds / 60)),
          // The reader's own reading, not a neutral default: recomposing a
          // sitting must not quietly put them back at "Steady".
          energy: plan._meta?.energy ?? undefined,
        });
        navigate(`/app/session/${nextId}`, { replace: true });
      } catch (e) {
        toast.error((e as Error)?.message || "Could not recompose this sitting");
      } finally {
        setRepairing(false);
      }
    },
    [plan, preflight.totalSeconds, navigate],
  );

  if (plan && !preflight.ok) {
    return (
      <PreflightCard
        issues={preflight.issues}
        repairs={preflight.repairs}
        onRepair={handleRepair}
        onHome={() => navigate("/app")}
        busy={repairing}
      />
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 bg-background px-6 text-center">
        <HomeOrb size={96} />
        <div className="max-w-sm">
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground/90">The door did not open</p>
          <p className="mt-2 text-sm leading-relaxed text-foreground/85">{error}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground/80">
            Nothing was lost. Try again, or return Home — this sitting is still saved.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button size="sm" onClick={retry} className="rounded-full">Try again</Button>
          <Button size="sm" variant="ghost" onClick={() => navigate("/app")} className="rounded-full text-muted-foreground">
            Back Home
          </Button>
        </div>
      </div>
    );
  }

  if (!sessionId || !plan) {
    // Seamless continuation of the cosmic orb shown on Home while the
    // generated session plan loads — never a blank black screen.
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 bg-background px-6 text-center">
        <div className="h-32 w-32">
          <HomeOrb className="h-full w-full" />
        </div>
        <div>
          <p className="text-sm font-display italic text-foreground/80">Preparing your sitting…</p>
          <p className="mt-1.5 text-[10px] uppercase tracking-[0.28em] text-muted-foreground/80">
            Gathering the threads
          </p>
        </div>
      </div>
    );
  }

  // The agenda card is an opt-in frame. It earns its place only when it tells
  // the reader something real: a multi-step sitting whose shape, length and
  // master they have not yet seen. A single practice opens directly into the
  // practice — showing a menu for one step would be a click for nothing.
  const wantsAgenda = (plan.steps?.length ?? 0) > 1;

  return (
    <SessionShellProvider sessionId={sessionId} plan={plan} startAtAgenda={wantsAgenda}>
      <GuidedFlowShell />
    </SessionShellProvider>
  );
}

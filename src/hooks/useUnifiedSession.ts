/**
 * useUnifiedSession — the single hook a surface reads to know
 * "who is this person (soul) and what should they do next (unified brain)".
 *
 * Combines:
 *   • readSoul(userId)         — lifelong model (phase, fingerprint, cadence)
 *   • unifiedSessionForUser()  — gate → need → dose → steps, with seed
 *
 * Both are best-effort: no user or no tables ⇒ null, never a crash.
 */
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { readSoul } from "@/lib/session/soulReader";
import type { SoulModel } from "@/lib/session/soulEngine";
import {
  unifiedSessionForUser,
  type UnifiedSession,
} from "@/lib/session/unifiedBrain";
import { getCurrentGate } from "@/lib/consciousness/dailyGates";
import { loadSuitability } from "@/lib/prescription";

export interface UseUnifiedSessionResult {
  soul: SoulModel | null;
  plan: UnifiedSession | null;
  loading: boolean;
  error: Error | null;
  refresh: () => void;
}

export function useUnifiedSession(timeBudgetMin?: number): UseUnifiedSessionResult {
  const [soul, setSoul] = useState<SoulModel | null>(null);
  const [plan, setPlan] = useState<UnifiedSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [gate, setGate] = useState(() => getCurrentGate(new Date().getHours()));

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setSoul(null);
        setPlan(null);
        return;
      }

      const hour = new Date().getHours();
      const [nextSoul, nextPlan] = await Promise.all([
        readSoul(user.id, { hour }),
        unifiedSessionForUser(user.id, {
          hour,
          timeBudgetMin,
          suitability: loadSuitability(),
        }),
      ]);

      setSoul(nextSoul);
      setPlan(nextPlan);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [timeBudgetMin]);

  useEffect(() => {
    const tick = () => setGate(getCurrentGate(new Date().getHours()));
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    load();
  }, [gate, load]);

  return { soul, plan, loading, error, refresh: load };
}

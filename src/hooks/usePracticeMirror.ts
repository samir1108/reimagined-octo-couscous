import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildHumanMirror,
  type HumanMirror,
} from "@/lib/practice/universe/mirror";
import {
  practiceAnalytics,
  practiceInsights,
  practiceMomentum,
  type PracticeAnalytics,
  type PracticeInsightsResult,
  type PracticeMomentum,
} from "@/lib/practice/universe/analytics";
import {
  EVIDENCE_V3_STORAGE_KEY,
  PRACTICE_EVIDENCE_EVENT,
  readEvidenceV3,
} from "@/lib/practice/universe/storage";
import type { PracticeEvidenceV3 } from "@/lib/practice/universe/types";

export interface PracticeMirrorModel {
  generatedAt: string;
  analytics: PracticeAnalytics;
  momentum: PracticeMomentum;
  insights: PracticeInsightsResult;
  mirror: HumanMirror;
}

export function usePracticeMirror() {
  const [evidence, setEvidence] = useState<PracticeEvidenceV3>(() => readEvidenceV3());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const refresh = useCallback(() => {
    setEvidence(readEvidenceV3());
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === EVIDENCE_V3_STORAGE_KEY) refresh();
    };
    const onLocal = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener(PRACTICE_EVIDENCE_EVENT, onLocal);
    window.addEventListener("focus", onLocal);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(PRACTICE_EVIDENCE_EVENT, onLocal);
      window.removeEventListener("focus", onLocal);
    };
  }, [refresh]);

  const model = useMemo<PracticeMirrorModel | null>(() => {
    if (!ready) return null;
    return {
      generatedAt: new Date().toISOString(),
      analytics: practiceAnalytics(evidence),
      momentum: practiceMomentum(evidence),
      insights: practiceInsights(evidence),
      mirror: buildHumanMirror(evidence),
    };
  }, [ready, evidence]);

  const isEmpty = model ? model.analytics.totals.completedPractices === 0 : true;

  return { evidence, ready, model, isEmpty, refresh };
}

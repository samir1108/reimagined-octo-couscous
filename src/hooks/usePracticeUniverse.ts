import { useCallback, useEffect, useMemo, useState } from "react";
import {
  EVIDENCE_V3_STORAGE_KEY,
  PRACTICE_EVIDENCE_EVENT,
  readEvidenceV3,
  writeEvidenceV3,
} from "@/lib/practice/universe/storage";
import { allDomainProgressions } from "@/lib/practice/universe/progression";
import { rhythmStats } from "@/lib/practice/universe/rhythm";
import { getUniverseStats } from "@/lib/practice/universe/library";
import { isPracticeSyncEnabled, syncCurrentUserPracticeEvidence } from "@/lib/practice/universe/sync";
import type { PracticeEvidenceV3 } from "@/lib/practice/universe/types";

export function usePracticeUniverse() {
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
    if (!isPracticeSyncEnabled()) return;
    let cancelled = false;
    void syncCurrentUserPracticeEvidence().then((result) => {
      if (!cancelled && result?.ok) setEvidence(result.merged);
    });
    return () => {
      cancelled = true;
    };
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

  const stats = useMemo(() => (ready ? getUniverseStats() : null), [ready]);

  const progressions = useMemo(
    () => (ready ? allDomainProgressions(evidence) : []),
    [ready, evidence],
  );

  const progressionByDomain = useMemo(
    () => new Map(progressions.map((progression) => [progression.domainId, progression])),
    [progressions],
  );

  const rhythm = useMemo(() => rhythmStats(evidence), [evidence]);

  const saveEvidence = useCallback((next: PracticeEvidenceV3) => {
    writeEvidenceV3(next);
    setEvidence(next);
  }, []);

  return {
    evidence,
    ready,
    stats,
    progressions,
    progressionByDomain,
    rhythm,
    refresh,
    saveEvidence,
  };
}

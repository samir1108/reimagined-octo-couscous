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
import type { PracticeEvidenceV3 } from "@/lib/practice/universe/types";

export function usePracticeUniverse() {
  const [evidence, setEvidence] = useState<PracticeEvidenceV3>(() => readEvidenceV3());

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

  const stats = useMemo(() => getUniverseStats(), []);

  const progressions = useMemo(() => allDomainProgressions(evidence), [evidence]);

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
    stats,
    progressions,
    progressionByDomain,
    rhythm,
    refresh,
    saveEvidence,
  };
}

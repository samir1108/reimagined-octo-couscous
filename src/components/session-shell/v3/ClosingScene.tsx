import { SessionCompleteScreen, type CompletionCredit } from "../SessionCompleteScreen";
import { buildClosingCredits, type ClosingCredit } from "./credits";
import type { SessionStep, CompletedStepRecord, SessionCompleteResult } from "@/lib/session-shell/types";

export type { ClosingCredit };
export { buildClosingCredits };

export interface ClosingSceneProps {
  result: SessionCompleteResult;
  completedSteps?: CompletedStepRecord[];
  syncError?: boolean;
  steps?: SessionStep[];
  completedIndices?: number[];
  skippedIndices?: number[];
  onHome: () => void;
  onAnalytics: () => void;
}

/**
 * ClosingScene — closing credits for the sitting, laid over the existing
 * completion receipt (which keeps the ledger, whisper and analytics intact).
 */
export function ClosingScene({
  result,
  completedSteps = [],
  syncError = false,
  steps = [],
  completedIndices = [],
  skippedIndices = [],
  onHome,
  onAnalytics,
}: ClosingSceneProps) {
  const credits: CompletionCredit[] = buildClosingCredits(steps, completedIndices, skippedIndices);
  return (
    <SessionCompleteScreen
      result={result}
      completedSteps={completedSteps}
      syncError={syncError}
      credits={credits}
      onHome={onHome}
      onAnalytics={onAnalytics}
    />
  );
}

import { getStepThreshold } from "@/lib/sessionThresholds";
import { getImperativeTitle } from "../stepRevolution";
import type { SessionStep } from "@/lib/session-shell/types";

export interface ClosingCredit {
  roman: string;
  name: string;
  title: string;
  crossed: boolean;
}

export function buildClosingCredits(
  steps: SessionStep[] = [],
  completedIndices: number[] = [],
  skippedIndices: number[] = [],
): ClosingCredit[] {
  return steps
    .map((step, i) => {
      const crossed = completedIndices.includes(i);
      const skipped = skippedIndices.includes(i);
      if (!crossed && !skipped) return null;
      const threshold = getStepThreshold(step, i);
      return {
        roman: threshold.roman,
        name: threshold.name,
        title: getImperativeTitle(step),
        crossed,
      };
    })
    .filter((row): row is ClosingCredit => row !== null);
}

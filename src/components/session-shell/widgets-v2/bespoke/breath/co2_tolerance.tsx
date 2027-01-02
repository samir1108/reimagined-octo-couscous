import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function Co2ToleranceWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="CO2 Tolerance"
      detail="4 · 4 · 6"
      note="Gentle holds only. Dizziness or air hunger means stop and breathe normally."
    />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 2 },
  { key: "exhale", label: "Exhale", seconds: 6 },
  { key: "rest", label: "Rest", seconds: 2 },
];

export function CalmBreathTwoWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Calm Breath 2" detail="4 · 2 · 6 · 2" />;
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 6 },
  { key: "rest", label: "Rest", seconds: 2 },
];

export function RhythmBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Rhythm" detail="4 · 6 · rest 2" />;
}

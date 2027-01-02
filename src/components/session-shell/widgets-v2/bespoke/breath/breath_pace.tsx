import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function BreathPaceWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Pace Setter" detail="4 · 6" />;
}

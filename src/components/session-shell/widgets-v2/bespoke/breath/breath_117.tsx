import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function PaceBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Pace" detail="4 · 6" />;
}

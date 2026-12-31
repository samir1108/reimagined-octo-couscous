import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Quiet inhale", seconds: 3 },
  { key: "exhale", label: "Quiet exhale", seconds: 6 },
];

export function QuietBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Quiet Breath" detail="3 · 6" />;
}

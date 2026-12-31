import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Warm inhale", seconds: 4 },
  { key: "exhale", label: "Slow exhale", seconds: 6 },
];

export function SunBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Sun Breath" detail="right nostril · 4 · 6" />;
}

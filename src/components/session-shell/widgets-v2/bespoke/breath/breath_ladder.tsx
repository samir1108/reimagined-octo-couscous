import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 4 },
  { key: "rest", label: "Rest", seconds: 4 },
];

export function BreathLadderHeroWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Breath Ladder" detail="4 → 5 → 6" />;
}

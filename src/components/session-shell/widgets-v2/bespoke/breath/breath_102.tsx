import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Slow inhale", seconds: 6 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function SlowInhaleWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Slow Inhale" detail="6 · 6" />;
}

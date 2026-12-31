import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 6 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function ResonanceBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Resonance" detail="6 · 6" />;
}

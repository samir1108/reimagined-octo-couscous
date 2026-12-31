import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 5 },
  { key: "exhale", label: "Exhale", seconds: 5 },
];

export function CoherentBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Coherent" detail="5 · 5" />;
}

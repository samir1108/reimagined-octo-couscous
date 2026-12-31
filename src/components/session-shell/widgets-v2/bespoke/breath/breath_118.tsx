import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 5 },
  { key: "hold", label: "Hold", seconds: 2 },
  { key: "exhale", label: "Exhale", seconds: 7 },
];

export function FlowBreathWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Flow" detail="5 · 2 · 7" />;
}

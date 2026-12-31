import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 1 },
  { key: "exhale", label: "Long exhale", seconds: 8 },
];

export function SighResetPatternWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Sigh Reset" detail="4 · 1 · 8" />;
}

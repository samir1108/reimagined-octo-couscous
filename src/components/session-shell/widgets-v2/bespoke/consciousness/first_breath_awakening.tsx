import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "../breath/PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "exhale", label: "Exhale", seconds: 6 },
];

export function FirstBreathAwakeningWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="First Breath Awakening"
      detail="4 · 6"
      note="Breathe as if for the first time. Nothing to repeat."
    />
  );
}

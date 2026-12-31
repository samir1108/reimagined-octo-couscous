import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 2 },
  { key: "exhale", label: "Exhale", seconds: 2 },
];

export function FireBreathWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="Fire Breath"
      detail="gentle bellows"
      note="Keep it soft. Skip this one if pregnant, dizzy, or prone to nosebleeds."
    />
  );
}

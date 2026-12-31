import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold gently", seconds: 7 },
  { key: "exhale", label: "Exhale", seconds: 8 },
];

export function HoldPracticeWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="Hold Practice"
      detail="4 · 7 · 8"
      note="Never force a hold. Come out early whenever you need."
    />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Ocean inhale", seconds: 4 },
  { key: "exhale", label: "Ocean exhale", seconds: 6 },
];

export function OceanBreathWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="Ocean Breath"
      detail="ujjayi · 4 · 6"
      note="Keep the throat soft, like fogging a mirror."
    />
  );
}

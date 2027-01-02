import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale left", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 4 },
  { key: "exhale", label: "Exhale right", seconds: 6 },
];

export function AlternateNostrilBreathWidget(props: WidgetProps) {
  return (
    <PatternBreath
      {...props}
      phases={PHASES}
      title="Alternate Nostril"
      detail="left · right"
      note="Use the thumb and ring finger, or simply imagine the side."
    />
  );
}

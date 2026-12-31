import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { PatternBreath, type PatternPhase } from "./PatternBreath";

const PHASES: readonly PatternPhase[] = [
  { key: "inhale", label: "Inhale", seconds: 4 },
  { key: "hold", label: "Hold", seconds: 2 },
  { key: "exhale", label: "Long exhale", seconds: 8 },
];

export function LongExhaleWidget(props: WidgetProps) {
  return <PatternBreath {...props} phases={PHASES} title="Long Exhale" detail="4 · 2 · 8" />;
}

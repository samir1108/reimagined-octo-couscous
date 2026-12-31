import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionWitnessWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Witness" detail="Watch without fixing." presets={[5, 10]} extra={{ practice: "witness" }} />
  );
}

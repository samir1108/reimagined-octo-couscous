import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionStillnessWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Stillness" detail="Nothing to move." presets={[3, 5, 10]} extra={{ practice: "stillness" }} />
  );
}

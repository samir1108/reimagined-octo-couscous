import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionMindfulWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Mindful" detail="Awake to this breath." presets={[3, 5, 10]} extra={{ practice: "mindful" }} />
  );
}

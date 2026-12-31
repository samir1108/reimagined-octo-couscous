import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionObserveWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="wave" title="Observe" detail="Watch what arrives." presets={[3, 5, 10]} extra={{ practice: "observe" }} />
  );
}

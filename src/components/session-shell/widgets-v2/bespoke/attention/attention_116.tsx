import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionAlertWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Alert" detail="Bright and easy." presets={[3, 5, 10]} extra={{ practice: "alert" }} />
  );
}

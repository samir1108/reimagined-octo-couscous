import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionClearWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="wave" title="Clear" detail="Nothing extra." presets={[3, 5, 10]} extra={{ practice: "clear" }} />
  );
}

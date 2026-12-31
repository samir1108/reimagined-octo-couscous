import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionPresenceWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Presence" detail="Here, already." presets={[3, 5, 10]} extra={{ practice: "presence" }} />
  );
}

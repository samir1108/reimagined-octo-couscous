import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionAttendWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Attend" detail="Steady, not strained." presets={[5, 10, 15]} extra={{ practice: "attend" }} />
  );
}

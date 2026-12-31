import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyPostureWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="ring" title="Posture" detail="Lengthen, don't stiffen." presets={[2, 3, 5]} extra={{ practice: "posture" }} />
  );
}

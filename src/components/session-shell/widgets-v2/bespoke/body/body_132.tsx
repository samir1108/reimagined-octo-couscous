import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body132Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="gaze" title="Breath Body 2" detail="Follow the sensation." presets={[2, 3, 5]} extra={{ practice: "body_132" }} />;
}
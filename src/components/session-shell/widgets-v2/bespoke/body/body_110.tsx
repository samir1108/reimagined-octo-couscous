import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyHeartWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Heart" detail="Hand on heart, listen." presets={[2, 3, 5]} extra={{ practice: "heart" }} />;
}

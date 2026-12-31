import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyBellyWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Belly" detail="Breathe into the belly." presets={[2, 3, 5]} extra={{ practice: "belly" }} />;
}

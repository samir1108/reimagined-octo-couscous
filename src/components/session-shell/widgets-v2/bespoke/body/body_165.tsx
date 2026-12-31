import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body165Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Posture 4" detail="Gentle attention." presets={[2, 3, 5]} extra={{ practice: "body_165" }} />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body135Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Embodiment 2" detail="Gentle attention." presets={[2, 3, 5]} extra={{ practice: "body_135" }} />;
}
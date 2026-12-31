import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body175Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="walk" title="Embodiment 4" detail="Rest in the body." presets={[2, 3, 5]} extra={{ practice: "body_175" }} />;
}
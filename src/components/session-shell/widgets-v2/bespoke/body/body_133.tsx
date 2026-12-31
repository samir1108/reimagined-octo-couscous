import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body133Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="walk" title="Somatic 2" detail="Rest in the body." presets={[2, 3, 5]} extra={{ practice: "body_133" }} />;
}
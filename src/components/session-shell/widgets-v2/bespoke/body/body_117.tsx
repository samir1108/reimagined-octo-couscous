import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function FormWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Form" detail="Notice the shape you make." presets={[2, 3, 5]} extra={{ practice: "form" }} />;
}

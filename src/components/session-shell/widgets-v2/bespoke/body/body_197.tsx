import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body197Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sway" title="Form 5" detail="Slow and steady." presets={[2, 3, 5]} extra={{ practice: "body_197" }} />;
}
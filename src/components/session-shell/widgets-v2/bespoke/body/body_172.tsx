import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body172Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Breath Body 4" detail="Nothing to force." presets={[2, 3, 5]} extra={{ practice: "body_172" }} />;
}
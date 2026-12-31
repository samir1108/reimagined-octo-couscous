import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body136Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Physical 2" detail="Nothing to force." presets={[2, 3, 5]} extra={{ practice: "body_136" }} />;
}
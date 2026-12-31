import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body190Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Heart 5" detail="Nothing to force." presets={[2, 3, 5]} extra={{ practice: "body_190" }} />;
}
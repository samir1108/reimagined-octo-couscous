import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body154Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="wave" title="Felt Sense 3" detail="Nothing to force." presets={[2, 3, 5]} extra={{ practice: "body_154" }} />;
}
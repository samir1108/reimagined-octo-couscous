import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body201Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Sensation 6" detail="Gentle attention." presets={[2, 3, 5]} extra={{ practice: "body_201" }} />;
}
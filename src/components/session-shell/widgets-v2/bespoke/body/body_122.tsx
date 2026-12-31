import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body122Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Tension 2" detail="Let the body lead." presets={[2, 3, 5]} extra={{ practice: "body_122" }} />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body194Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Felt Sense 5" detail="Let the body lead." presets={[2, 3, 5]} extra={{ practice: "body_194" }} />;
}
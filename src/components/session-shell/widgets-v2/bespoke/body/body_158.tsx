import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body158Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Shape 3" detail="Let the body lead." presets={[2, 3, 5]} extra={{ practice: "body_158" }} />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyRootWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="gaze" title="Root" detail="Steady base, soft face." presets={[2, 3, 5]} extra={{ practice: "root" }} />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodyGroundWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="wave" title="Ground" detail="Feel the floor meet you." presets={[2, 3, 5]} extra={{ practice: "ground" }} />
  );
}

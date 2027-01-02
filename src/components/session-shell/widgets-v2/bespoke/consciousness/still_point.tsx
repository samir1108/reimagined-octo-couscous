import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function StillPointWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="gaze"
      title="Still Point"
      detail="Let attention rest on one point."
      presets={[1, 2, 3]}
      note="Fix the gaze softly. If the eyes water, blink and return."
      extra={{ practice: "still_point" }}
    />
  );
}

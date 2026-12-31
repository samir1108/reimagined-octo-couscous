import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function YantraGazeWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="gaze"
      title="Yantra Gaze"
      detail="Rest the eyes on one point."
      presets={[2, 3, 5]}
      note="Blink freely. Rest the eyes if they water."
      extra={{ practice: "yantra_gaze" }}
    />
  );
}

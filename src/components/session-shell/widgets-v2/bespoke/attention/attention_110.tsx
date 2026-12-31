import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionGazeWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="gaze"
      title="Gaze"
      detail="Soft eyes, steady point."
      presets={[1, 2, 3]}
      note="Blink freely. Rest the eyes if they water."
      extra={{ practice: "gaze" }}
    />
  );
}

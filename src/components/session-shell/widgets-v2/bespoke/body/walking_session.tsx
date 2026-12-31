import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function WalkingSessionWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="walk"
      title="Walking"
      detail="Slow, steady steps."
      presets={[5, 10, 20]}
      extra={{ practice: "walking_session" }}
    />
  );
}

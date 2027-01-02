import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function SilenceTimerWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Silence"
      detail="Nothing to hear, nothing to do."
      presets={[2, 5, 10]}
      extra={{ practice: "silence_timer" }}
    />
  );
}

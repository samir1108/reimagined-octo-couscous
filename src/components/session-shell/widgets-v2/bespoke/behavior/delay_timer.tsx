import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function DelayTimerWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="ring"
      title="Delay Timer"
      detail="Wait before deciding."
      presets={[1, 2, 5]}
      extra={{ practice: "delay_timer" }}
    />
  );
}

import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function MeditationTimerWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="ring"
      title="Meditation Timer"
      detail="Sit, follow, return."
      presets={[5, 10, 20]}
      extra={{ practice: "meditation" }}
    />
  );
}

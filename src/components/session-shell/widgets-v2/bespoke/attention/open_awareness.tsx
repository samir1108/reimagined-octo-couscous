import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function OpenAwarenessWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Open Awareness"
      detail="No object. Just notice."
      presets={[5, 10, 20]}
      extra={{ practice: "open_awareness" }}
    />
  );
}

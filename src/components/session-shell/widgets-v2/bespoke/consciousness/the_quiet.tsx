import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function TheQuietWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="The Quiet"
      detail="Nothing to do, nothing to fix."
      presets={[5, 10, 20]}
      extra={{ practice: "the_quiet" }}
    />
  );
}

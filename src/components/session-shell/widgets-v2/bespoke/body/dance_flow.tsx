import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function DanceFlowWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sway"
      title="Dance Flow"
      detail="Let the body choose."
      presets={[3, 5, 10]}
      extra={{ practice: "dance_flow" }}
    />
  );
}

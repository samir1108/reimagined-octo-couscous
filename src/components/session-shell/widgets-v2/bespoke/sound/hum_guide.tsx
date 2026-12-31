import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function HumGuideWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Humming"
      detail="Low hum, long exhale."
      presets={[1, 2, 3]}
      note="Lips loose. Let the hum ride the out-breath."
      extra={{ practice: "hum_guide" }}
    />
  );
}

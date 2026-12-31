import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function SilenceMeterWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Silence Meter"
      detail="Listen. No microphone needed."
      presets={[3, 5, 10]}
      note="No microphone is used. Just listen to the room."
      extra={{ practice: "silence_meter" }}
    />
  );
}

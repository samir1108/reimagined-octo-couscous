import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BreathSoundFieldWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Breath Sound"
      detail="Hear the breath arrive and leave."
      presets={[2, 3, 5]}
      extra={{ practice: "breath_sound_field" }}
    />
  );
}

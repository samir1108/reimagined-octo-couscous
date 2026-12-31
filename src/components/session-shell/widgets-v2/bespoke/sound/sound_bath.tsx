import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function SoundBathWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Sound Bath"
      detail="Let the tones wash through."
      presets={[5, 10, 20]}
      note="Nothing to follow. Let the sound move around you."
      extra={{ practice: "sound_bath" }}
    />
  );
}

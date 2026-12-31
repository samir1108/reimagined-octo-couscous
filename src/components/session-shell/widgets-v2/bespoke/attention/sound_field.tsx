import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function SoundFieldWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="wave"
      title="Sound Field"
      detail="Let every sound arrive."
      presets={[3, 5, 10]}
      extra={{ practice: "sound_field" }}
    />
  );
}

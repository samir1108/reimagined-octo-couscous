import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function EyeRestWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Eye Rest"
      detail="Look far, then let the eyes soften."
      presets={[1, 2, 3]}
      note="Blink freely. Rest the eyes if they water."
      extra={{ practice: "eye_rest" }}
    />
  );
}

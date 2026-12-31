import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionTratakaTwoWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="gaze"
      title="Trataka"
      detail="Steady gaze, then soft eyes."
      presets={[2, 3, 5]}
      note="Blink freely. Rest the eyes if they water."
      extra={{ practice: "trataka" }}
    />
  );
}

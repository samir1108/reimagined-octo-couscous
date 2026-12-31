import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function ListeningFieldWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Listening Field"
      detail="No object, just sounds."
      presets={[3, 5, 10]}
      extra={{ practice: "listening_field" }}
    />
  );
}

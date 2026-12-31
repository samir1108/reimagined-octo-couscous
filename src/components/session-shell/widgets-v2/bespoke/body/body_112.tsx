import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BreathBodyWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sky" title="Breath Body" detail="Breath and body, one motion." presets={[2, 3, 5]} extra={{ practice: "breath_body" }} />;
}

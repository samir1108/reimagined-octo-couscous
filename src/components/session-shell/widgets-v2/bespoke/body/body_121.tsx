import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function SensationTwoWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Sensation 2" detail="Feel what is already there." presets={[2, 3, 5]} extra={{ practice: "sensation" }} />;
}

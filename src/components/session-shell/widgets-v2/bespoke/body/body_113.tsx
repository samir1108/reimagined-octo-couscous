import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function SomaticWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sway" title="Somatic" detail="Track what moves inside." presets={[2, 3, 5]} extra={{ practice: "somatic" }} />;
}

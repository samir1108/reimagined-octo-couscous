import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function BodySpineWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="ring" title="Spine" detail="Lengthen one vertebra at a time." presets={[2, 3, 5]} extra={{ practice: "spine" }} />;
}

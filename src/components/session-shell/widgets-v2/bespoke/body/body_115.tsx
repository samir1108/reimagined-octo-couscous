import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function EmbodimentWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="walk" title="Embodiment" detail="Be here, in this body." presets={[2, 3, 5]} extra={{ practice: "embodiment" }} />;
}

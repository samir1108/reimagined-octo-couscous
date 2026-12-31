import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function ShapeWidget(props: WidgetProps) {
  return <TimedPractice {...props} variant="sway" title="Shape" detail="Where does the body widen?" presets={[2, 3, 5]} extra={{ practice: "shape" }} />;
}

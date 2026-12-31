import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function Body187Widget(props: WidgetProps) {
  return <TimedPractice {...props} variant="walk" title="Root 5" detail="Rest in the body." presets={[2, 3, 5]} extra={{ practice: "body_187" }} />;
}
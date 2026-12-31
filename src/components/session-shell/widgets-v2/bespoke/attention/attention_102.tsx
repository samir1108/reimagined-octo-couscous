import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "./TimedPractice";

export function AttentionNoticeWidget(props: WidgetProps) {
  return (
    <TimedPractice {...props} variant="sky" title="Notice" detail="Notice and let go." presets={[3, 5, 10]} extra={{ practice: "notice" }} />
  );
}

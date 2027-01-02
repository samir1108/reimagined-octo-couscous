import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pulse 3" detail="Notice the trend." />;
}
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pulse 6" detail="Notice the trend." />;
}